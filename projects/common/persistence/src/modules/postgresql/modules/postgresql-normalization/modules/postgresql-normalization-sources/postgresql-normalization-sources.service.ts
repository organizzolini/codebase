import fs from "node:fs";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { PostgresqlCredentialsService } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { POSTGRES_STOP_SIGNALS } from "../../../../../postgresql-utilities/postgresql-utilities.constants";
import { postgresConnection } from "../../../postgresql-connection/postgresql-connection.utilities";
import { PostgresqlContainerService } from "../../../postgresql-container/postgresql-container.service";
import { PostgresqlNormalizationOptionsError } from "../../postgresql-normalization.constants";

import {
  POSTGRES_NORMALIZATION_ERRORS_SCHEMA,
  POSTGRES_NORMALIZATION_MIGRATIONS_GLOB,
  POSTGRES_NORMALIZATION_NO_ROWS_MESSAGE,
} from "./postgresql-normalization-sources.constants";

import type { StartedPostgresContainer } from "../../../postgresql-container/postgresql-container.types";
import type {
  PostgresNormalizationSourcePlan,
  PostgresNormalizationSources,
} from "./postgresql-normalization-sources.types";

/**
 * Opens the databases a normalization report reads: the one a URI names, or a throwaway container with a project's migrations, which it removes however the run ends.
 */
@Injectable()
export class PostgresqlNormalizationSourcesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly containers: PostgresqlContainerService,
    private readonly credentials: PostgresqlCredentialsService,
    private readonly execution: ExecutionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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

  /** The error again, without the password or anything a driver attached, such as a query's values. */
  private maskError(error: unknown, password: string): Error {
    // A host with two addresses fails with an error for each, and no message.
    const { data } = POSTGRES_NORMALIZATION_ERRORS_SCHEMA.safeParse(error);
    const causes = data?.errors ?? [error];
    const masked = new Error(
      causes
        .map((cause) =>
          cause instanceof Error ? cause.message : String(cause),
        )
        .map((text) => this.credentials.maskPostgresCredentials(text, password))
        .join("; "),
    );
    if (error instanceof Error) {
      masked.name = error.name;
      masked.stack = this.credentials.maskPostgresCredentials(
        error.stack ?? "",
        password,
      );
    }
    return masked;
  }

  /** Starts a project's container, fills it when a command is given, and connects. */
  private async openProject(
    project: string,
    plan: PostgresNormalizationSourcePlan,
  ): Promise<PostgresNormalizationSources> {
    const { password } = postgresConnection({ environment: {}, project });
    const maskError = (error: unknown): Error =>
      this.maskError(error, password);
    try {
      const { container, stop } = await this.start(project, plan.extensions);
      const dataSource = this.credentials.dataSource(container.connection);
      const close = async (): Promise<void> => {
        try {
          if (dataSource.isInitialized) await dataSource.destroy();
        } finally {
          await stop();
        }
      };
      try {
        const isSeeded = await this.seed(plan, container.environment);
        await dataSource.initialize();

        return {
          close,
          maskError,
          ...(isSeeded ? { rows: dataSource } : {}),
          schema: dataSource,
        };
      } catch (error) {
        try {
          await close();
        } catch {
          // The exit tries again, and this must not hide the first error.
        }
        throw error;
      }
    } catch (error) {
      throw maskError(error);
    }
  }

  /** Connects to a running database, which has both the schema and the rows. */
  private async openUri(uri: string): Promise<PostgresNormalizationSources> {
    const connection = this.credentials.parsePostgresUri(uri, "--source-uri");
    const maskError = (error: unknown): Error =>
      this.maskError(error, connection.password);
    const dataSource = this.credentials.dataSource(connection);
    try {
      await dataSource.initialize();
    } catch (error) {
      throw maskError(error);
    }

    return {
      close: async () => dataSource.destroy(),
      maskError,
      rows: dataSource,
      schema: dataSource,
    };
  }

  /**
   * Fills the container when rows are wanted, and tells whether it did.
   * @throws When the command fails.
   */
  private async seed(
    { schemaOnly, seedCommand }: PostgresNormalizationSourcePlan,
    environment: Readonly<Record<string, string>>,
  ): Promise<boolean> {
    if (schemaOnly) {
      return false;
    }
    if (seedCommand === undefined) {
      process.stderr.write(POSTGRES_NORMALIZATION_NO_ROWS_MESSAGE);
      return false;
    }

    // Standard output is the report, so the command prints to standard error.
    process.stderr.write("🌱 Running --seed-command\n");
    const { failure, status } = await this.execution.executeAsync(
      ["sh", "-c", `exec 1>&2\n${seedCommand}`],
      { env: environment, output: "inherit" },
    );
    if (status !== 0) {
      const reason = failure === undefined ? "" : ` (${failure.message})`;
      throw new Error(
        `--seed-command exited ${status}${reason}: ${seedCommand}`,
      );
    }
    return true;
  }

  /**
   * Starts a container with the migrations of the working directory, removed at exit unless stopped before.
   * @throws When there are none, or one fails.
   */
  private async start(
    project: string,
    extensions: readonly string[],
  ): Promise<{
    container: StartedPostgresContainer;
    stop: () => Promise<void>;
  }> {
    const migrations = POSTGRES_NORMALIZATION_MIGRATIONS_GLOB;
    if (fs.globSync(migrations).length === 0) {
      throw new PostgresqlNormalizationOptionsError(
        `--project reads ${migrations}, and ${process.cwd()} has none: run it from the folder of ${project}'s database project`,
      );
    }

    process.stderr.write(
      `🐘 Starting a container with the migrations of ${project}\n`,
    );
    const starting = this.containers.start({
      extensions,
      migrations: [migrations],
      project,
    });
    const release = this.guard(starting);
    try {
      const container = await starting;

      return {
        container,
        stop: async () => {
          await container.stop();
          release();
        },
      };
    } catch (error) {
      release();
      throw error;
    }
  }

  // 🌎 Public Methods

  /**
   * Opens what the plan names, which the caller closes.
   * @throws When a database cannot be reached, built, or seeded, the password masked.
   */
  async open(
    plan: PostgresNormalizationSourcePlan,
  ): Promise<PostgresNormalizationSources> {
    const { project, sourceUri = "" } = plan;

    return project === undefined
      ? this.openUri(sourceUri)
      : this.openProject(project, plan);
  }
}
