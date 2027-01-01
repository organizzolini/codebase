import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { PostgresqlCredentialsService } from "./modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlDumpService } from "./modules/postgresql-dump/postgresql-dump.service";
import { PostgresqlTablesService } from "./modules/postgresql-tables/postgresql-tables.service";
import { PostgresqlViewsService } from "./modules/postgresql-views/postgresql-views.service";
import {
  POSTGRES_CLIENT_MAJOR_VERSION,
  POSTGRES_CLIENT_MAXIMUM_BUFFER_BYTES,
  POSTGRES_FEATURE_NOT_SUPPORTED,
  POSTGRES_HAS_MIGRATIONS_SCHEMA,
  POSTGRES_HAS_MIGRATIONS_SQL,
  POSTGRES_MIGRATIONS_SCHEMA,
  POSTGRES_REFERENCING_TABLES_SCHEMA,
  POSTGRES_REFERENCING_TABLES_SQL,
  POSTGRES_SCHEMA_TABLES_SCHEMA,
  POSTGRES_SCHEMA_TABLES_SQL,
  POSTGRES_SKIPPED_TABLES,
  POSTGRES_VERSION_PATTERN,
  PostgresClientError,
  PostgresClientToolError,
  PostgresListMigrationsError,
  PostgresListTablesError,
  postgresMigrationsSql,
  PostgresReferencedTablesError,
  PostgresTruncateError,
} from "./postgresql-utilities.constants";

import type {
  PostgresClientOutput,
  PostgresClientRun,
  PostgresClientTool,
  PostgresDumpEntry,
  PostgresDumpOptions,
  PostgresListOptions,
  PostgresQuery,
  PostgresRestoreOptions,
  PostgresTruncateOptions,
  PostgresUriConnection,
} from "./postgresql-utilities.types";

/**
 * Runs the PostgreSQL client tools against a connection parsed from a URI.
 * Credentials reach a tool only through its `PG*` environment, never its
 * arguments, and a tool's failure surfaces as a `PostgresClientError`
 * carrying its own error text with credentials masked.
 */
@Injectable()
export class PostgresqlUtilitiesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly credentials: PostgresqlCredentialsService,
    private readonly dumps: PostgresqlDumpService,
    private readonly execution: ExecutionService,
    private readonly tableNames: PostgresqlTablesService,
    private readonly views: PostgresqlViewsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The Postgres error code `error` carries. A TypeORM `QueryFailedError`
   * copies it from the driver's error onto itself.
   */
  private postgresErrorCode(error: unknown): string | undefined {
    return error instanceof Error &&
      "code" in error &&
      typeof error.code === "string"
      ? error.code
      : undefined;
  }

  /** Reads `connection` through the `pg` driver, throwing a `Failure` with credentials masked. */
  private async read<Result>(
    connection: PostgresUriConnection,
    Failure: new (detail: string) => Error,
    reading: (query: PostgresQuery) => Promise<Result>,
  ): Promise<Result> {
    const dataSource = this.credentials.dataSource(connection);

    try {
      await dataSource.initialize();
      return await reading(async (sql, parameters = []) =>
        dataSource.query<unknown[]>(sql, [...parameters]),
      );
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Failure(
        this.credentials.maskPostgresCredentials(detail, connection.password),
      );
    } finally {
      if (dataSource.isInitialized) await dataSource.destroy();
    }
  }

  /**
   * The tool runs that recreate `tables`, their scripts written: one psql
   * transaction, since pg_restore runs no SQL but its dump's.
   * @throws PostgresViewsError.
   */
  private async recreatingRuns(
    { clean, connection, contents, tables }: PostgresRestoreOptions,
    directory: string,
    flags: readonly string[],
  ): Promise<PostgresClientRun[]> {
    const views =
      clean === true
        ? await this.views.readingViews({ connection, tables })
        : [];
    const drop = path.join(directory, "drop-views.sql");
    const restore = path.join(directory, "restore-tables.sql");
    const recreate = path.join(directory, "recreate-views.sql");
    const trigger = path.join(directory, "run-triggers.sql");

    await fs.writeFile(drop, views.map((view) => view.drop).join("\n"));
    await fs.writeFile(recreate, "");
    // A view or sequence can be selected too, and takes no delete.
    const dumped = this.dumps.dumpedTables(contents, "table");
    // The restore's script empties the search_path, which a trigger may need.
    const triggers = ["RESET search_path;"];
    for (const table of tables) {
      if (!dumped.has(table)) continue;
      const quoted = this.tableNames.quotePostgresTable(table);
      // Deleting no row still runs the statement triggers created after the rows.
      triggers.push(`DELETE FROM ${quoted} WHERE false;`);
    }
    await fs.writeFile(trigger, triggers.join("\n"));

    const dumpViews: PostgresClientRun = {
      args: [
        `--file=${recreate}`,
        "--no-password",
        "--strict-names",
        ...views.map(({ name }) => `--table=${name}`),
      ],
      connection,
      tool: "pg_dump",
    };
    return [
      { args: [`--file=${restore}`, ...flags], tool: "pg_restore" },
      // Naming no view would dump the whole database. Not schema-only: a
      // materialized view's rows are its REFRESH.
      ...(views.length > 0 ? [dumpViews] : []),
      {
        args: [
          "--no-password",
          "--no-psqlrc",
          "--quiet",
          "--set=ON_ERROR_STOP=1",
          "--single-transaction",
          `--file=${drop}`,
          `--file=${restore}`,
          `--file=${recreate}`,
          `--file=${trigger}`,
        ],
        connection,
        tool: "psql",
      },
    ];
  }

  /**
   * Runs `tool` with its connection in the environment, resolving its output
   * once it exits zero.
   * @throws PostgresClientError on failure.
   */
  private async run(
    tool: PostgresClientTool,
    args: readonly string[],
    connection?: PostgresUriConnection,
  ): Promise<PostgresClientOutput> {
    const result = await this.execution.executeAsync([tool, ...args], {
      env: this.credentials.postgresProcessEnvironment(connection),
      maxBuffer: POSTGRES_CLIENT_MAXIMUM_BUFFER_BYTES,
      replaceEnvironment: true,
    });
    if (result.status === 0) return result;

    throw new PostgresClientError({
      code: result.failure?.code ?? result.status,
      detail: this.credentials.maskPostgresCredentials(
        this.credentials.describePostgresFailure(result),
        connection?.password,
      ),
      tool,
    });
  }

  /** Writes the dump entries to restore for `tables`, resolving the file. */
  private async writeRestoreList(
    directory: string,
    contents: readonly PostgresDumpEntry[],
    tables: readonly string[],
  ): Promise<string> {
    const list = path.join(directory, "restore.list");
    const ids = this.dumps.selectPostgresDumpEntries(contents, tables);
    await fs.writeFile(list, ids.map((id) => `${String(id)};\n`).join(""));
    return list;
  }

  // 🌎 Public Methods

  /**
   * Dumps exactly `tables` to a custom-format `file`; `--strict-names` makes a
   * missing table an error. @throws PostgresClientError when pg_dump fails.
   */
  async dump({
    connection,
    content,
    file,
    tables,
  }: PostgresDumpOptions): Promise<void> {
    await this.run(
      "pg_dump",
      [
        "--format=custom",
        `--file=${file}`,
        "--no-password",
        "--strict-names",
        ...this.dumps.postgresContentFlags(content),
        ...tables.map((table) => `--table=${table}`),
      ],
      connection,
    );
  }

  /**
   * Checks that `tool` is installed at major version 18, before any connection.
   * @throws PostgresClientToolError when it is missing or the wrong version.
   */
  async ensureTool(tool: PostgresClientTool): Promise<void> {
    const result = await this.execution.executeAsync([tool, "--version"], {
      maxBuffer: POSTGRES_CLIENT_MAXIMUM_BUFFER_BYTES,
    });

    if (result.status !== 0) {
      throw new PostgresClientToolError(
        tool,
        result.failure?.code === "ENOENT"
          ? "was not found on your PATH"
          : `could not report its version: ${this.credentials.describePostgresFailure(result)}`,
      );
    }

    const { stdout } = result;
    const major = this.parsePostgresMajorVersion(stdout);
    if (major === undefined) {
      throw new PostgresClientToolError(
        tool,
        `reported an unrecognized version: ${JSON.stringify(stdout.trim())}`,
      );
    }
    if (major !== POSTGRES_CLIENT_MAJOR_VERSION) {
      throw new PostgresClientToolError(
        tool,
        `is major version ${String(major)}, but ${String(POSTGRES_CLIENT_MAJOR_VERSION)} is required`,
      );
    }
  }

  /**
   * Reads the dump's table of contents with `pg_restore --list`, which connects
   * to no database. @throws PostgresClientError when it cannot read the file.
   */
  async list(file: string): Promise<PostgresDumpEntry[]> {
    const { stdout } = await this.run("pg_restore", [
      "--list",
      "--verbose",
      file,
    ]);
    return this.dumps.parsePostgresDumpContents(stdout);
  }

  /**
   * The migrations run in `schema`, in order; none without a migrations table.
   * @throws PostgresListMigrationsError when it cannot connect or run.
   */
  async listMigrations({
    connection,
    schema,
  }: PostgresListOptions): Promise<string[]> {
    return this.read(connection, PostgresListMigrationsError, async (query) => {
      const [{ found }] = POSTGRES_HAS_MIGRATIONS_SCHEMA.parse(
        await query(POSTGRES_HAS_MIGRATIONS_SQL, [schema]),
      );
      if (!found) return [];
      const table = this.tableNames.quotePostgresTable(`${schema}.migrations`);
      const rows = POSTGRES_MIGRATIONS_SCHEMA.parse(
        await query(postgresMigrationsSql(table)),
      );
      return rows.map(({ name }) => name);
    });
  }

  /**
   * The base tables of `schema` but the migrations and typeorm_metadata tables, sorted, as
   * `schema.table`.
   * @throws PostgresListTablesError when it cannot connect or run.
   */
  async listTables({
    connection,
    schema,
  }: PostgresListOptions): Promise<string[]> {
    return this.read(connection, PostgresListTablesError, async (query) => {
      const rows = POSTGRES_SCHEMA_TABLES_SCHEMA.parse(
        await query(POSTGRES_SCHEMA_TABLES_SQL, [
          schema,
          POSTGRES_SKIPPED_TABLES,
        ]),
      );
      return rows.map(({ table }) => `${schema}.${table}`);
    });
  }

  /**
   * The major version a client tool's `--version` output reports, such as 18
   * for `18beta1`; `undefined` for unrecognized output.
   */
  parsePostgresMajorVersion(output: string): number | undefined {
    const major = POSTGRES_VERSION_PATTERN.exec(output)?.[1];
    return major === undefined ? undefined : Number(major);
  }

  /**
   * Restores `tables` in one transaction. Recreating them keeps their indexes and
   * the views reading them, and runs their triggers.
   * @throws PostgresClientError, PostgresViewsError.
   */
  async restore(options: PostgresRestoreOptions): Promise<void> {
    const { clean, connection, content, contents, file, tables } = options;
    const directory = await fs.mkdtemp(
      path.join(os.tmpdir(), "database-import-"),
    );

    try {
      const list = await this.writeRestoreList(directory, contents, tables);
      const flags = [
        "--no-owner",
        "--no-privileges",
        ...(clean === true && content.ddl ? ["--clean", "--if-exists"] : []),
        ...this.dumps.postgresContentFlags(content),
        `--use-list=${list}`,
        file,
      ];
      const rows: PostgresClientRun = {
        args: [
          `--dbname=${connection.database}`,
          "--no-password",
          "--single-transaction",
          "--exit-on-error",
          ...flags,
        ],
        connection,
        tool: "pg_restore",
      };
      const runs = content.ddl
        ? await this.recreatingRuns(options, directory, flags)
        : [rows];
      for (const run of runs) {
        await this.run(run.tool, run.args, run.connection);
      }
    } finally {
      await fs.rm(directory, { force: true, recursive: true });
    }
  }

  /**
   * Empties tables through the `pg` driver, since `pg_restore` cannot do
   * data-only restores. Commits on its own.
   * @throws PostgresReferencedTablesError or PostgresTruncateError; nothing truncated.
   */
  async truncate({
    connection,
    tables,
  }: PostgresTruncateOptions): Promise<void> {
    const dataSource = this.credentials.dataSource(connection);
    const { password } = connection;

    try {
      await dataSource.initialize();
      await this.truncatePostgresTables(
        async (sql, parameters = []) =>
          dataSource.query<unknown[]>(sql, [...parameters]),
        tables,
      );
    } catch (error) {
      if (error instanceof PostgresReferencedTablesError) throw error;
      const detail = error instanceof Error ? error.message : String(error);
      throw new PostgresTruncateError(
        this.credentials.maskPostgresCredentials(detail, password),
      );
    } finally {
      if (dataSource.isInitialized) await dataSource.destroy();
    }
  }

  /**
   * Empties exactly `tables` in one `TRUNCATE` without `CASCADE`, which fails if
   * an outside table references them.
   * @throws PostgresReferencedTablesError naming the tables to add.
   */
  async truncatePostgresTables(
    query: PostgresQuery,
    tables: readonly string[],
  ): Promise<void> {
    const quoted = tables.map((table) =>
      this.tableNames.quotePostgresTable(table),
    );

    try {
      await query(`TRUNCATE TABLE ${quoted.join(", ")}`);
    } catch (error) {
      if (this.postgresErrorCode(error) !== POSTGRES_FEATURE_NOT_SUPPORTED) {
        throw error;
      }

      const referencing = POSTGRES_REFERENCING_TABLES_SCHEMA.parse(
        await query(POSTGRES_REFERENCING_TABLES_SQL, [quoted]),
      ).map(({ table }) => table);
      if (referencing.length === 0) throw error;
      throw new PostgresReferencedTablesError(referencing);
    }
  }
}
