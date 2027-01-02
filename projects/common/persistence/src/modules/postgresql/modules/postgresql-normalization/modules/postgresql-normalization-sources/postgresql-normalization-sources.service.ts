import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { PostgresqlPortForwardService } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service";
import { PostgresqlCredentialsService } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { POSTGRES_STOP_SIGNALS } from "../../../../../postgresql-utilities/postgresql-utilities.constants";
import { PROJECT_NAME_PATTERN } from "../../../../postgresql.constants";
import { postgresConnection } from "../../../postgresql-connection/postgresql-connection.utilities";
import { PostgresqlContainerService } from "../../../postgresql-container/postgresql-container.service";
import { PostgresqlNormalizationOptionsError } from "../../postgresql-normalization.constants";

import {
  POSTGRES_NORMALIZATION_ERRORS_SCHEMA,
  POSTGRES_NORMALIZATION_EXTENSIONS,
  POSTGRES_NORMALIZATION_MIGRATIONS_GLOB,
  POSTGRES_NORMALIZATION_NO_ROWS_MESSAGE,
} from "./postgresql-normalization-sources.constants";

import type { PostgresqlClusterEnvironment } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.types";
import type { PostgresConnection } from "../../../../postgresql.types";
import type { StartedPostgresContainer } from "../../../postgresql-container/postgresql-container.types";
import type {
  PostgresNormalizationOpened,
  PostgresNormalizationSourcePlan,
  PostgresNormalizationSources,
} from "./postgresql-normalization-sources.types";
import type { DataSource } from "typeorm";

/**
 * Opens what a normalization report reads: a URI's database, or a throwaway container with a project's migrations, and the project's rows in the cluster. However the run ends, none stays open.
 */
@Injectable()
export class PostgresqlNormalizationSourcesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly containers: PostgresqlContainerService,
    private readonly credentials: PostgresqlCredentialsService,
    private readonly execution: ExecutionService,
    private readonly forwards: PostgresqlPortForwardService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Closes what was opened, the last first, going on past one that fails.
   * @throws The first error.
   */
  private async closeAll({
    closers,
  }: PostgresNormalizationOpened): Promise<void> {
    const errors: unknown[] = [];
    for (const close of closers.toReversed()) {
      try {
        await close();
      } catch (error) {
        errors.push(error);
      }
    }
    if (errors.length > 0) {
      throw errors[0];
    }
  }

  /** Connects to a database, to be closed with the others. */
  private async connect(
    { closers, passwords }: PostgresNormalizationOpened,
    connection: Omit<PostgresConnection, "schema">,
  ): Promise<DataSource> {
    passwords.push(connection.password);
    const dataSource = this.credentials.dataSource(connection);
    await dataSource.initialize();
    closers.push(async () => dataSource.destroy());

    return dataSource;
  }

  /** Removes the container when the process exits or is told to stop, once it has started; returns the undo. */
  private guard(starting: Promise<StartedPostgresContainer>): () => void {
    let id: string | undefined;
    const settled = starting.then(
      (container) => {
        ({ id } = container);
      },
      () => {
        // The caller reports it, and a container that failed is gone.
      },
    );
    // An exit waits for nothing, so this must block.
    const removeOnExit = (): void => {
      if (id !== undefined) {
        this.execution.execute(["docker", "rm", "--force", "--volumes", id]);
      }
    };
    process.once("exit", removeOnExit);
    const listeners = POSTGRES_STOP_SIGNALS.map(([signal, code]) => {
      const listener = (): void => {
        void settled.then(() => process.exit(code));
      };
      process.on(signal, listener);
      return [signal, listener] as const;
    });

    return () => {
      process.removeListener("exit", removeOnExit);
      for (const [signal, listener] of listeners) {
        process.removeListener(signal, listener);
      }
    };
  }

  /** The error again, without the passwords or anything a driver attached, such as a query's values. */
  private maskError(error: unknown, passwords: readonly string[]): Error {
    const mask = (text: string): string =>
      passwords.reduce(
        (masked, password) =>
          this.credentials.maskPostgresCredentials(masked, password),
        text,
      );
    // A host with two addresses fails with an error for each, and no message.
    const { data } = POSTGRES_NORMALIZATION_ERRORS_SCHEMA.safeParse(error);
    const causes = data?.errors ?? [error];
    const masked = new Error(
      causes
        .map((cause) =>
          cause instanceof Error ? cause.message : String(cause),
        )
        .map((text) => mask(text))
        .join("; "),
    );
    if (error instanceof Error) {
      masked.name = error.name;
      masked.stack = mask(error.stack ?? "");
    }
    return masked;
  }

  /** Connects to a project's rows in the cluster as its reader. */
  private async openCluster(
    opened: PostgresNormalizationOpened,
    project: string,
    environment: PostgresqlClusterEnvironment,
  ): Promise<DataSource> {
    process.stderr.write(
      `🔌 Connecting to ${project}_${environment} in the cluster, to read only\n`,
    );
    const forward = await this.forwards.open({ access: ["read"], project });
    opened.closers.push(forward.close);

    return this.connect(opened, forward.connect(environment, "read"));
  }

  /**
   * Builds a schema from each of the migrations, and connects to where the rows are.
   * @throws PostgresqlNormalizationOptionsError when two places are named for them.
   */
  private async openProject(
    opened: PostgresNormalizationOpened,
    {
      environment,
      migrations = [POSTGRES_NORMALIZATION_MIGRATIONS_GLOB],
      seedCommand,
    }: PostgresNormalizationSourcePlan,
  ): Promise<PostgresNormalizationSources> {
    if (environment !== undefined && seedCommand !== undefined) {
      throw new PostgresqlNormalizationOptionsError(
        "pass one of --environment, for a deployed project's rows, and --seed-command, for rows of its own",
      );
    }
    const project = this.readProject();
    opened.passwords.push(
      postgresConnection({ environment: {}, project }).password,
    );
    const schemas: DataSource[] = [];
    for (const [index, glob] of migrations.entries()) {
      const container = await this.start(opened, project, glob);
      if (seedCommand !== undefined && index === migrations.length - 1) {
        await this.seed(seedCommand, container.environment);
      }
      schemas.push(await this.connect(opened, container.connection));
    }
    // Only now, since the forward's own exit on a signal waits for no container to start.
    const rows =
      environment === undefined
        ? seedCommand && schemas.at(-1)
        : await this.openCluster(opened, project, environment);
    if (rows === undefined) {
      process.stderr.write(POSTGRES_NORMALIZATION_NO_ROWS_MESSAGE);
    }

    return { project, ...(rows ? { rows } : {}), schemas };
  }

  /** Connects to a running database, which has both the schema and the rows. */
  private async openUri(
    opened: PostgresNormalizationOpened,
    uri: string,
  ): Promise<PostgresNormalizationSources> {
    const rows = await this.connect(
      opened,
      this.credentials.parsePostgresUri(uri, "--source-uri"),
    );

    return { rows, schemas: [rows] };
  }

  /**
   * The project whose database project the working directory is, as `lexico` of `lexico-db`.
   * @throws PostgresqlNormalizationOptionsError when it is none.
   */
  private readProject(): string {
    const folder = path.basename(process.cwd());
    const project = folder.replace(/-db$/u, "");
    if (project === folder || !PROJECT_NAME_PATTERN.test(project)) {
      throw new PostgresqlNormalizationOptionsError(
        `${process.cwd()} is no database project: run this from a folder such as projects/lexico/lexico-db, or pass --source-uri`,
      );
    }

    return project;
  }

  /**
   * Fills a container with a project's rows.
   * @throws When the command fails.
   */
  private async seed(
    seedCommand: string,
    variables: Readonly<Record<string, string>>,
  ): Promise<void> {
    // Standard output is the report, so the command prints to standard error.
    process.stderr.write("🌱 Running --seed-command\n");
    const { failure, status } = await this.execution.executeAsync(
      ["sh", "-c", `exec 1>&2\n${seedCommand}`],
      { env: variables, output: "inherit" },
    );
    if (status !== 0) {
      const reason = failure === undefined ? "" : ` (${failure.message})`;
      throw new Error(
        `--seed-command exited ${status}${reason}: ${seedCommand}`,
      );
    }
  }

  /**
   * Starts a container with a project's migrations, removed at exit unless closed before.
   * @throws When there are none, or one fails.
   */
  private async start(
    { closers }: PostgresNormalizationOpened,
    project: string,
    migrations: string,
  ): Promise<StartedPostgresContainer> {
    if (fs.globSync(migrations).length === 0) {
      throw new PostgresqlNormalizationOptionsError(
        `${migrations} names no migration of ${project}`,
      );
    }

    process.stderr.write(
      `🐘 Starting a container with the migrations of ${project}\n`,
    );
    const starting = this.containers.start({
      extensions: POSTGRES_NORMALIZATION_EXTENSIONS,
      migrations: [migrations],
      project,
    });
    const release = this.guard(starting);
    try {
      const container = await starting;
      closers.push(async () => {
        await container.stop();
        release();
      });

      return container;
    } catch (error) {
      release();
      throw error;
    }
  }

  // 🌎 Public Methods

  /**
   * Opens what the plan names for `read`, and closes it again.
   * @throws When a database cannot be opened or read, the password masked.
   */
  async read<Result>(
    plan: PostgresNormalizationSourcePlan,
    read: (sources: PostgresNormalizationSources) => Promise<Result>,
  ): Promise<Result> {
    const opened: PostgresNormalizationOpened = { closers: [], passwords: [] };
    let result: Result;
    try {
      result = await read(
        plan.sourceUri === undefined
          ? await this.openProject(opened, plan)
          : await this.openUri(opened, plan.sourceUri),
      );
    } catch (error) {
      await this.closeAll(opened).catch(() => {
        // The first error is the one to report, and the exit tries to remove the containers again.
      });
      throw this.maskError(error, opened.passwords);
    }
    try {
      await this.closeAll(opened);
    } catch (error) {
      // The result stands, and the exit tries to remove the containers again.
      process.stderr.write(
        `⚠️ ${this.maskError(error, opened.passwords).message}\n`,
      );
    }

    return result;
  }
}
