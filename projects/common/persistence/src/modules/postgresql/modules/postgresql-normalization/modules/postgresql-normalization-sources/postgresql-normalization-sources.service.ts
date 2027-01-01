import fs from "node:fs";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { PostgresqlPortForwardService } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service";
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

import type { PostgresqlClusterEnvironment } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.types";
import type { StartedPostgresContainer } from "../../../postgresql-container/postgresql-container.types";
import type {
  PostgresNormalizationRows,
  PostgresNormalizationSourcePlan,
  PostgresNormalizationSources,
} from "./postgresql-normalization-sources.types";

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

  /** Closes after an error, which a second one must not hide. */
  private async closeAfterError(close: () => Promise<void>): Promise<void> {
    try {
      await close();
    } catch {
      // The first error is the one to report.
    }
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

  /** Connects to a project's rows in the cluster as its reader, adding the password to those to mask. */
  private async openCluster(
    project: string,
    environment: PostgresqlClusterEnvironment,
    passwords: string[],
  ): Promise<PostgresNormalizationRows> {
    process.stderr.write(
      `🔌 Connecting to ${project}_${environment} in the cluster, to read only\n`,
    );
    const forward = await this.forwards.open({ access: ["read"], project });
    try {
      const connection = forward.connect(environment, "read");
      passwords.push(connection.password);
      const rows = this.credentials.dataSource(connection);
      await rows.initialize();

      return {
        close: async () => {
          try {
            await rows.destroy();
          } finally {
            await forward.close();
          }
        },
        rows,
      };
    } catch (error) {
      await this.closeAfterError(forward.close);
      throw error;
    }
  }

  /** Starts a project's container, and connects to it and to where its rows are. */
  private async openProject(
    project: string,
    plan: PostgresNormalizationSourcePlan,
  ): Promise<PostgresNormalizationSources> {
    const passwords = [
      postgresConnection({ environment: {}, project }).password,
    ];
    const maskError = (error: unknown): Error =>
      this.maskError(error, passwords);
    try {
      const { container, stop } = await this.start(project, plan.extensions);
      const schema = this.credentials.dataSource(container.connection);
      const close = async (): Promise<void> => {
        try {
          if (schema.isInitialized) await schema.destroy();
        } finally {
          await stop();
        }
      };
      try {
        const isSeeded = await this.seed(plan, container.environment);
        await schema.initialize();
        if (plan.environment === undefined || plan.schemaOnly) {
          return {
            close,
            maskError,
            ...(isSeeded ? { rows: schema } : {}),
            schema,
          };
        }

        // Only now, since the forward's own exit on a signal waits for no container to start.
        const cluster = await this.openCluster(
          project,
          plan.environment,
          passwords,
        );
        return {
          close: async () => {
            try {
              await cluster.close();
            } finally {
              await close();
            }
          },
          maskError,
          rows: cluster.rows,
          schema,
        };
      } catch (error) {
        // The exit tries to remove the container again.
        await this.closeAfterError(close);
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
      this.maskError(error, [connection.password]);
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
    { environment, schemaOnly, seedCommand }: PostgresNormalizationSourcePlan,
    variables: Readonly<Record<string, string>>,
  ): Promise<boolean> {
    if (schemaOnly || environment !== undefined) {
      return false;
    }
    if (seedCommand === undefined) {
      process.stderr.write(POSTGRES_NORMALIZATION_NO_ROWS_MESSAGE);
      return false;
    }

    // Standard output is the report, so the command prints to standard error.
    // It ends at every exit: Ctrl-C does not reach its group, nor SIGTERM any child.
    process.stderr.write("🌱 Running --seed-command\n");
    const { failure, status } = await this.execution.executeAsync(
      ["sh", "-c", `exec 1>&2\n${seedCommand}`],
      { env: variables, group: true, output: "inherit" },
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
