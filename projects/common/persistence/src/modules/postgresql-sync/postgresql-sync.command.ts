import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { PostgresqlTablesService } from "../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { postgresConnection } from "../postgresql/modules/postgresql-connection/postgresql-connection.utilities";

import { PostgresqlTransferService } from "./modules/postgresql-transfer/postgresql-transfer.service";
import {
  POSTGRESQL_SYNC_DESCRIPTION,
  POSTGRESQL_SYNC_OPTIONS_SCHEMA,
  PostgresqlSyncOptionsError,
  repeatedFilterMessage,
  replaceFilterMessage,
} from "./postgresql-sync.constants";

import type { PostgresqlTransferPlan } from "./modules/postgresql-transfer/postgresql-transfer.types";
import type { PostgresqlSyncCommandOptions } from "./postgresql-sync.types";

/**
 * Moves a project's tables from a source database to a target database, each
 * the local one or one of the project's in the cluster, over a
 * `kubectl port-forward` that closes afterwards, or directly from inside the
 * cluster. Every option is validated before any connection opens.
 */
@Command({
  description: POSTGRESQL_SYNC_DESCRIPTION,
  name: "postgresql-sync",
})
@Injectable()
export class PostgresqlSyncCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly tableNames: PostgresqlTablesService,
    private readonly transfer: PostgresqlTransferService,
  ) {
    super();
    this.logger.setContext(PostgresqlSyncCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Each `--filter` condition by its qualified table.
   * @throws PostgresqlSyncOptionsError for a table named twice.
   */
  private filtersOf(
    filters: readonly { condition: string; table: string }[],
    schema: string,
  ): Map<string, string> {
    const byTable = new Map<string, string>();
    const tables = this.tableNames.qualifyTableNames(
      filters.map(({ table }) => table),
      schema,
    );
    for (const [index, table] of tables.entries()) {
      if (byTable.has(table)) {
        throw new PostgresqlSyncOptionsError(repeatedFilterMessage(table));
      }
      byTable.set(table, filters[index]?.condition ?? "");
    }
    return byTable;
  }

  /**
   * The project's local connection, from its `<PROJECT>_POSTGRES_*` variables.
   * @throws PostgresqlSyncOptionsError when they cannot be used.
   */
  private localOf(project: string): PostgresqlTransferPlan["local"] {
    try {
      return postgresConnection({ environment: process.env, project });
    } catch (error) {
      throw new PostgresqlSyncOptionsError(
        `The ${project.toUpperCase()}_POSTGRES_* variables cannot be used: ${String(error)}`,
      );
    }
  }

  /**
   * Validates every option and reads the local connection, before any
   * connection opens.
   * @throws PostgresqlSyncOptionsError.
   */
  private plan(options: PostgresqlSyncCommandOptions): PostgresqlTransferPlan {
    const parsed = POSTGRESQL_SYNC_OPTIONS_SCHEMA.safeParse(options);
    if (!parsed.success) {
      throw new PostgresqlSyncOptionsError(
        parsed.error.issues.map(({ message }) => message).join("; "),
      );
    }

    const { data } = parsed;
    const { direct, dryRun, filter, mode, project, source, table, target } =
      data;
    const local = this.localOf(project);
    const filters = this.filtersOf(filter, local.schema);
    if (mode === "replace" && filters.size > 0) {
      throw new PostgresqlSyncOptionsError(
        replaceFilterMessage([...filters.keys()]),
      );
    }
    return {
      direct: direct === true,
      dryRun: dryRun === true,
      filters,
      local,
      mode,
      project,
      refreshViews: data.refreshViews === true,
      source,
      tables: table,
      target,
    };
  }

  // 🌎 Public Methods

  /** Parses `--direct`, for a Job inside the cluster. */
  @Option({
    description:
      "Reach production and staging at the host and login of the <PROJECT>_POSTGRES_* variables, as a Job in the cluster does, instead of through kubectl port-forward",
    flags: "--direct",
  })
  parseDirect(): boolean {
    return true;
  }

  /** Parses `--dry-run`, which does everything but the writes. */
  @Option({
    description:
      "Do everything but the writes: connect, read, and say what would change",
    flags: "--dry-run",
  })
  parseDryRun(): boolean {
    return true;
  }

  /** Collects each repeated `--filter` into one list. */
  @Option({
    description:
      "Copy only the rows of a table meeting a SQL condition on the source, and only the rows of other synced tables whose parents are copied; repeat for several tables",
    flags: "--filter <table=condition>",
  })
  parseFilter(value: string, previous: string[] = []): string[] {
    return [...previous, value];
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

  /** Parses `--refresh-views`. */
  @Option({
    description:
      "After the sync, refresh every materialized view of the project's schema in the target, those read first",
    flags: "--refresh-views",
  })
  parseRefreshViews(): boolean {
    return true;
  }

  /** Parses `--source`, where the tables are read from. */
  @Option({
    description:
      "Where to read from: local, or the project's production or staging database in the cluster",
    flags: "--source <endpoint>",
  })
  parseSource(value: string): string {
    return value;
  }

  /** Collects each repeated `--table` into one list. */
  @Option({
    description:
      "Table to sync, in the project's schema or as schema.table; repeat for several. Without it, every table but the migrations and typeorm_metadata tables",
    flags: "--table <name>",
  })
  parseTable(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses `--target`, where the tables are written to. */
  @Option({
    description:
      "Where to write to: local, production, or staging; never the same as --source",
    flags: "--target <endpoint>",
  })
  parseTarget(value: string): string {
    return value;
  }

  /** Syncs the project's tables from the source to the target. */
  async run(
    _passedParameters: string[],
    options: PostgresqlSyncCommandOptions,
  ): Promise<void> {
    await this.transfer.run(this.plan(options));
  }
}
