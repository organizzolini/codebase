import { CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { postgresConnection } from "../../../postgresql/postgresql.utilities";
import { PostgresqlSyncService } from "../../postgresql-sync.service";

import {
  POSTGRESQL_SYNC_OPTIONS_SCHEMA,
  PostgresqlSyncOptionsError,
} from "./postgresql-sync-command.constants";

import type {
  PostgresqlSyncDirection,
  PostgresqlSyncPlan,
} from "../../postgresql-sync.types";
import type { PostgresqlSyncCommandOptions } from "./postgresql-sync-command.types";

/**
 * What `postgresql-push` and `postgresql-pull` share: the flags, their
 * validation, and the local database read from the project's
 * `<PROJECT>_POSTGRES_*` variables. A subclass names its direction.
 */
export abstract class PostgresqlSyncCommand extends CommandRunner {
  // 🏗 Dependency Injection

  protected constructor(
    protected readonly logger: LoggerService,
    protected readonly sync: PostgresqlSyncService,
  ) {
    super();
    this.logger.setContext(new.target.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Which way the command moves data. */
  protected abstract readonly direction: PostgresqlSyncDirection;

  // 🔏 Private Methods

  /**
   * Validates every option and reads the local connection, before any
   * connection opens.
   * @throws PostgresqlSyncOptionsError on the first option that cannot be used.
   */
  private plan(options: PostgresqlSyncCommandOptions): PostgresqlSyncPlan {
    const parsed = POSTGRESQL_SYNC_OPTIONS_SCHEMA.safeParse(options);
    if (!parsed.success) {
      throw new PostgresqlSyncOptionsError(
        parsed.error.issues[0]?.message ?? "The options cannot be used",
      );
    }

    const { dryRun, environment, mode, project, table } = parsed.data;
    return {
      direction: this.direction,
      dryRun: dryRun === true,
      environment,
      local: postgresConnection({ environment: process.env, project }),
      mode,
      project,
      tables: table,
    };
  }

  // 🌎 Public Methods

  /** Parses `--dry-run`, which does everything but the writes. */
  @Option({
    description:
      "Do everything but the writes: connect, read, and say what would change",
    flags: "--dry-run",
  })
  parseDryRun(): boolean {
    return true;
  }

  /** Parses `--environment`, the project's cluster database. */
  @Option({
    description:
      "The project's cluster database to sync with: production (default) or staging",
    flags: "--environment <name>",
  })
  parseEnvironment(value: string): string {
    return value;
  }

  /** Parses `--mode`. */
  @Option({
    description:
      "merge (default) inserts new rows and updates changed ones, deleting nothing; replace drops the tables and creates them again from the source",
    flags: "--mode <mode>",
  })
  parseMode(value: string): string {
    return value;
  }

  /** Parses `--project`, whose `<PROJECT>_POSTGRES_*` variables name the local database. */
  @Option({
    description:
      "The project whose database to sync, e.g. caelundas; its local database comes from its <PROJECT>_POSTGRES_* variables",
    flags: "--project <name>",
  })
  parseProject(value: string): string {
    return value;
  }

  /** Collects each repeated `--table` into one list. */
  @Option({
    description:
      "Table to sync, in the project's schema or as schema.table; repeat for several. Without it, every table but the migrations table",
    flags: "--table <name>",
  })
  parseTable(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Syncs the project's tables in the command's direction. */
  async run(
    _passedParameters: string[],
    options: PostgresqlSyncCommandOptions,
  ): Promise<void> {
    await this.sync.run(this.plan(options));
  }
}
