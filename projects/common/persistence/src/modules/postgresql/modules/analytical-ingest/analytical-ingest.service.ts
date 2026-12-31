import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { LoggerService } from "@codebase/observability";

import { postgresSetLocalSearchPath } from "../postgresql-connection/postgresql-connection.utilities";

import {
  ANALYTICAL_SNAPSHOT_SQL,
  CRON_DATABASE,
  FREE_DUCKLAKE_MEMORY_SQL,
  IDENTIFIER_PATTERN,
  INGEST_PROCEDURE_SQL,
  MAX_CONCURRENT_ANALYTICAL_QUERIES,
  RECYCLE_DUCKLAKE_SQL,
  RECYCLE_TIMEOUT_MILLISECONDS,
  RESET_DUCKLAKE_THREADS_SQL,
  SET_ANALYTICAL_STATEMENT_TIMEOUT_SQL,
  SET_DUCKLAKE_MEMORY_LIMIT_SQL,
  SET_DUCKLAKE_SPILL_DIRECTORY_SQL,
  setDuckLakeThreadsSql,
  TAKE_ANALYTICAL_QUERY_PLACE_SQL,
} from "./analytical-ingest.constants";

import type { AnalyticalStatement } from "../../postgresql.types";
import type { OnApplicationShutdown } from "@nestjs/common";
import type { QueryRunner } from "typeorm";

/**
 * Installs the analytical ingest and runs the queries on its copies.
 * A migration freezes its own SQL.
 */
@Injectable()
export class AnalyticalIngestService implements OnApplicationShutdown {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(AnalyticalIngestService.name);
  }

  // 🔐 Private Fields

  private places: Promise<DataSource> | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The process's connections to the cron database, opened once. */
  private async connectPlaces(dataSource: DataSource): Promise<DataSource> {
    this.places ??= this.openCronDatabase(dataSource).catch(
      (error: unknown) => {
        this.places = undefined;
        throw error;
      },
    );
    return this.places;
  }

  /** Connects to the cron database as the data source's own role. */
  private async openCronDatabase({ options }: DataSource): Promise<DataSource> {
    if (options.type !== "postgres") {
      throw new Error("The analytical ingest needs a Postgres data source");
    }
    return new DataSource({
      ...options,
      database: CRON_DATABASE,
      entities: [],
      migrations: [],
      poolSize: MAX_CONCURRENT_ANALYTICAL_QUERIES,
      schema: "public",
      subscribers: [],
    }).initialize();
  }

  /** Caps and spills the session, runs the query on it, then frees its memory. */
  private async queryCapped<Row extends object>(
    runner: QueryRunner,
    { sql, threads }: AnalyticalStatement,
    parameters: readonly unknown[],
  ): Promise<Row[]> {
    await runner.query(SET_DUCKLAKE_MEMORY_LIMIT_SQL);
    // Set every time, since the session keeps the last query's threads.
    await runner.query(
      threads === undefined
        ? RESET_DUCKLAKE_THREADS_SQL
        : setDuckLakeThreadsSql(threads),
    );
    await runner.query(SET_DUCKLAKE_SPILL_DIRECTORY_SQL);
    const rows = (await runner.query(sql, [...parameters])) as Row[];
    // Before the commit, after which the pooler may hand the session to another client.
    await runner.query(FREE_DUCKLAKE_MEMORY_SQL);
    return rows;
  }

  /** Runs one statement in the cron database, as the migration's own role. */
  private async queryCronDatabase(
    queryRunner: QueryRunner,
    sql: string,
    parameters: (database: string) => string[],
  ): Promise<void> {
    const cron = await this.openCronDatabase(queryRunner.dataSource);
    try {
      const [{ database }] = (await queryRunner.query(
        "SELECT current_database() AS database",
      )) as [{ database: string }];
      await cron.query(sql, parameters(database));
    } finally {
      await cron.destroy();
    }
  }

  /** Runs the statement in a transaction, repairing the session on failure. */
  private async queryInTransaction<Row extends object>(
    dataSource: DataSource,
    statement: AnalyticalStatement,
    parameters: readonly unknown[],
  ): Promise<Row[]> {
    const { options } = dataSource;
    if (options.type !== "postgres" || !options.schema) {
      throw new Error(
        "The analytical query needs a schema on a Postgres data source",
      );
    }
    const analytical = `${options.schema}_analytical`;

    const runner = dataSource.createQueryRunner();
    try {
      await runner.startTransaction();
      // Local to the transaction, so the pooled connection keeps its search path.
      await runner.query(postgresSetLocalSearchPath(analytical));
      // So a hung query fails and frees its place.
      await runner.query(SET_ANALYTICAL_STATEMENT_TIMEOUT_SQL);
      const rows = await this.queryCapped<Row>(runner, statement, parameters);
      await runner.commitTransaction();
      return rows;
    } catch (error) {
      await this.repairSession(runner);
      throw error;
    } finally {
      await runner.release();
    }
  }

  /**
   * Recycles the session's DuckDB, failing when that hangs: ending the connection
   * is then what frees the query's place.
   */
  private async recycleWithinDeadline(runner: QueryRunner): Promise<void> {
    const late = new Error(
      `The recycle did not finish in ${String(RECYCLE_TIMEOUT_MILLISECONDS)} ms`,
    );
    let timer: NodeJS.Timeout | undefined;
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(reject, RECYCLE_TIMEOUT_MILLISECONDS, late);
    });
    try {
      await Promise.race([runner.query(RECYCLE_DUCKLAKE_SQL), deadline]);
    } finally {
      clearTimeout(timer);
    }
  }

  /** Rolls back, then recycles DuckDB; a session either fails on is destroyed. */
  private async repairSession(runner: QueryRunner): Promise<void> {
    const failures: string[] = [];
    const attempt = async (step: () => Promise<unknown>): Promise<void> => {
      try {
        await step();
      } catch (error) {
        failures.push(String(error));
      }
    };

    if (runner.isTransactionActive) {
      await attempt(async () => runner.rollbackTransaction());
    }
    await attempt(async () => this.recycleWithinDeadline(runner));
    if (failures.length === 0) return;

    // The pool drops an ended connection on release, rather than reusing it.
    await attempt(async () => {
      const connection = (await runner.connect()) as { end(): Promise<void> };
      await connection.end();
    });
    this.logger.error("💥 Failed repairing an analytical session", undefined, {
      failures,
    });
  }

  /** Throws unless every name can go into SQL unquoted. */
  private requireIdentifiers(names: readonly string[]): void {
    const invalid = names.find((name) => !IDENTIFIER_PATTERN.test(name));
    if (invalid !== undefined) {
      throw new Error(`Invalid identifier: ${invalid}`);
    }
  }

  /**
   * Gives this database its own DuckLake directory under the shared one, for
   * later sessions and this one, so two databases never share files.
   */
  private async setDatabaseDuckLakePath(
    queryRunner: QueryRunner,
  ): Promise<void> {
    const [row] = (await queryRunner.query(
      `SELECT current_database() AS database,
       current_setting('ducklake.default_table_path') AS shared,
       (SELECT split_part(setting, '=', 2)
          FROM pg_db_role_setting AS configured
          JOIN pg_database AS catalog ON catalog.oid = configured.setdatabase,
            unnest(configured.setconfig) AS setting
          WHERE catalog.datname = current_database() AND configured.setrole = 0
            AND setting LIKE 'ducklake.default_table_path=%') AS own,
       EXISTS (SELECT FROM pg_class JOIN pg_am ON pg_am.oid = pg_class.relam
          WHERE pg_am.amname = 'ducklake') AS populated`,
    )) as [
      {
        database: string;
        own: null | string;
        populated: boolean;
        shared: string;
      },
    ];

    let path = row.own;
    if (path === null) {
      if (row.populated) {
        throw new Error(
          "Install the analytical ingest before the first DuckLake table, or its files share the other databases' directory",
        );
      }
      path = `${row.shared}/${row.database}`;
      const [{ statement }] = (await queryRunner.query(
        "SELECT format('ALTER DATABASE %I SET ducklake.default_table_path = %L', $1::text, $2::text) AS statement",
        [row.database, path],
      )) as [{ statement: string }];
      await queryRunner.query(statement);
    }
    await queryRunner.query(
      "SELECT set_config('ducklake.default_table_path', $1, false)",
      [path],
    );
  }

  /** The statement ending in its sort, on a line no comment reaches. */
  private sortedStatement(statement: AnalyticalStatement): AnalyticalStatement {
    return {
      ...statement,
      sql: `${statement.sql}\norder by ${statement.sort.join(", ")}`,
    };
  }

  // 🌎 Public Methods

  /**
   * Installs the ingest of `tables` and its job, before any `USING ducklake`
   * table. For non-migrations: a migration freezes this SQL.
   */
  public async install(
    queryRunner: QueryRunner,
    schema: string,
    tables: readonly string[],
  ): Promise<void> {
    this.requireIdentifiers([schema, ...tables]);
    const analytical = `${schema}_analytical`;

    await this.setDatabaseDuckLakePath(queryRunner);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS ${analytical}`);
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS ${analytical}.ingest_changes (changed_at timestamptz NOT NULL DEFAULT now())`,
    );
    // SECURITY DEFINER, so any role that may write a source table can mark it.
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION ${analytical}.mark_analytical_change() RETURNS trigger
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $function$
     BEGIN INSERT INTO ${analytical}.ingest_changes DEFAULT VALUES; RETURN NULL; END
     $function$`,
    );
    for (const table of tables) {
      // PostgreSQL refuses these triggers on a view or materialized view, and the
      // triggers on its base tables already mark the change.
      const [relation] = (await queryRunner.query(
        "SELECT relkind IN ('r', 'p') AS plain FROM pg_class WHERE oid = $1::regclass",
        [`${schema}.${table}`],
      )) as [{ plain: boolean }];
      if (!relation.plain) continue;
      await queryRunner.query(
        `CREATE OR REPLACE TRIGGER mark_analytical_change
       AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON ${schema}.${table}
       FOR EACH STATEMENT EXECUTE FUNCTION ${analytical}.mark_analytical_change()`,
      );
    }
    await queryRunner.query(
      INGEST_PROCEDURE_SQL.replaceAll("__ANALYTICAL__", analytical),
    );
    // So the first run ingests the rows already there.
    await queryRunner.query(
      `INSERT INTO ${analytical}.ingest_changes DEFAULT VALUES`,
    );

    // 🕰️ Last, since the cron database commits it at once, whatever happens here.
    const names = tables.map((table) => `'${table}'`).join(", ");
    await this.queryCronDatabase(
      queryRunner,
      "SELECT cron.schedule_in_database($1, '* * * * *', $2, $3)",
      (database) => [
        `ingest_analytical_data/${database}/${schema}`,
        `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ; CALL ${analytical}.ingest_analytical_data('${schema}', ARRAY[${names}], only_if_changed => true)`,
        database,
      ],
    );
  }

  /** Closes the connections that hold this process's places. */
  public async onApplicationShutdown(): Promise<void> {
    const places = await this.places;
    this.places = undefined;
    await places?.destroy();
  }

  /**
   * Runs one statement on `<schema>_analytical`, capped and sorted, once a place all
   * APIs share is free. The schema is never a parameter.
   */
  public async query<Row extends object = Record<string, unknown>>(
    dataSource: DataSource,
    statement: AnalyticalStatement,
    parameters: readonly unknown[] = [],
  ): Promise<Row[]> {
    const sorted = this.sortedStatement(statement);
    const places = await this.connectPlaces(dataSource);
    return places.transaction(async (place) => {
      await place.query(TAKE_ANALYTICAL_QUERY_PLACE_SQL);
      return this.queryInTransaction<Row>(dataSource, sorted, parameters);
    });
  }

  /**
   * The id of the database's latest DuckLake snapshot. Read it before the copies,
   * to know when what was read from them is stale.
   */
  public async readSnapshot(dataSource: DataSource): Promise<string> {
    const [row] = await dataSource.query<[{ snapshot: string }]>(
      ANALYTICAL_SNAPSHOT_SQL,
    );
    return row.snapshot;
  }

  /**
   * Removes the triggers, procedure, change marks, and job, keeping the schema
   * and its tables. For non-migrations.
   */
  public async uninstall(
    queryRunner: QueryRunner,
    schema: string,
  ): Promise<void> {
    this.requireIdentifiers([schema]);
    const analytical = `${schema}_analytical`;

    // CASCADE drops the triggers that call it.
    await queryRunner.query(
      `DROP FUNCTION IF EXISTS ${analytical}.mark_analytical_change() CASCADE`,
    );
    await queryRunner.query(
      `DROP PROCEDURE IF EXISTS ${analytical}.ingest_analytical_data(text, text[], boolean, boolean)`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS ${analytical}.ingest_changes`,
    );
    // Last, since the cron database commits it at once, whatever happens here.
    await this.queryCronDatabase(
      queryRunner,
      "SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = $1",
      (database) => [`ingest_analytical_data/${database}/${schema}`],
    );
  }
}
