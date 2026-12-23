import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";

import { PostgresqlMergeCatalogService } from "./modules/postgresql-merge-catalog/postgresql-merge-catalog.service";
import { PostgresqlMergeLimitsService } from "./modules/postgresql-merge-limits/postgresql-merge-limits.service";
import { PostgresqlMergeLinksService } from "./modules/postgresql-merge-links/postgresql-merge-links.service";
import { PostgresqlMergeRowsService } from "./modules/postgresql-merge-rows/postgresql-merge-rows.service";
import {
  mergeFailedMessage,
  POSTGRES_MERGE_CLIENT_SCHEMA,
  POSTGRES_MERGE_PAGE_ROWS,
  POSTGRES_MERGE_ROWS_SCHEMA,
  PostgresMergeError,
} from "./postgresql-merge.constants";

import type {
  PostgresQuery,
  PostgresUriConnection,
} from "../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresMergeTableWork } from "./modules/postgresql-merge-rows/postgresql-merge-rows.types";
import type {
  PostgresMergeOptions,
  PostgresMergeResult,
  PostgresMergeSession,
  PostgresMergeSessions,
} from "./postgresql-merge.types";
import type { QueryRunner } from "typeorm";

/**
 * Merges tables from one database into another: inserts rows the target
 * lacks, updates rows whose values differ, and deletes nothing. Rows travel as
 * JSON that Postgres writes and reads. One target transaction, one source snapshot.
 */
@Injectable()
export class PostgresqlMergeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly catalog: PostgresqlMergeCatalogService,
    private readonly credentials: PostgresqlCredentialsService,
    private readonly limits: PostgresqlMergeLimitsService,
    private readonly links: PostgresqlMergeLinksService,
    private readonly rows: PostgresqlMergeRowsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Rolls the target back after a failure, when its transaction is still open. */
  private async abort({ target }: PostgresMergeSessions): Promise<void> {
    if (target.runner.isTransactionActive) {
      await target.runner.rollbackTransaction();
    }
  }

  /**
   * Connects both, then opens the transactions: a snapshot of the source,
   * read-only when it runs filters, and the target's own.
   */
  private async begin(
    { source, target }: PostgresMergeSessions,
    filtered: boolean,
  ): Promise<void> {
    // One after the other: a failure of the first leaves nothing connecting.
    await source.dataSource.initialize();
    await target.dataSource.initialize();
    await source.runner.startTransaction("REPEATABLE READ");
    if (filtered) await source.runner.query("SET TRANSACTION READ ONLY");
    await target.runner.startTransaction();
  }

  /** Releases both queries' connections, then closes both data sources. */
  private async close({
    source,
    target,
  }: PostgresMergeSessions): Promise<void> {
    await Promise.all([source.runner.release(), target.runner.release()]);
    await Promise.all(
      [source.dataSource, target.dataSource]
        .filter((dataSource) => dataSource.isInitialized)
        .map(async (dataSource) => dataSource.destroy()),
    );
  }

  /** A connection of its own to `connection`, with no schema on its search path. */
  private connect(
    { database, host, password, port, username }: PostgresUriConnection,
    { singleStatements = false } = {},
  ): PostgresMergeSession {
    const dataSource = new DataSource({
      applicationName: "database",
      database,
      host,
      logging: false,
      password,
      port,
      type: "postgres",
      username,
    });
    const runner = dataSource.createQueryRunner();
    const query = singleStatements
      ? this.singleStatementOn(runner)
      : this.queryOn(runner);
    return { dataSource, query, runner };
  }

  /** The error a failed merge surfaces as, its passwords masked. */
  private explain(
    error: unknown,
    { source, target }: PostgresMergeOptions,
  ): PostgresMergeError {
    if (error instanceof PostgresMergeError) return error;
    const detail = error instanceof Error ? error.message : String(error);
    return new PostgresMergeError(
      mergeFailedMessage(
        this.credentials.maskPostgresCredentials(
          this.credentials.maskPostgresCredentials(detail, source.password),
          target.password,
        ),
      ),
    );
  }

  /** Commits the target, or, for a dry run, rolls it back. */
  private async finish(
    { target }: PostgresMergeSessions,
    dryRun: boolean,
  ): Promise<void> {
    await (dryRun
      ? target.runner.rollbackTransaction()
      : target.runner.commitTransaction());
  }

  /** A session on each side, none yet connected. */
  private open(
    { source, target }: PostgresMergeOptions,
    filtered: boolean,
  ): PostgresMergeSessions {
    return {
      source: this.connect(source, { singleStatements: filtered }),
      target: this.connect(target),
    };
  }

  /** Runs SQL on `runner`, resolving its rows. */
  private queryOn(runner: QueryRunner): PostgresQuery {
    return async (sql, parameters = []) =>
      POSTGRES_MERGE_ROWS_SCHEMA.parse(
        await runner.query(sql, [...parameters]),
      );
  }

  /**
   * As `queryOn`, but through the extended protocol, which refuses a second
   * statement: a filter's condition cannot end its statement and start another.
   */
  private singleStatementOn(runner: QueryRunner): PostgresQuery {
    return async (sql, parameters = []) => {
      const client = POSTGRES_MERGE_CLIENT_SCHEMA.parse(await runner.connect());
      const { rows } = await client.query({
        queryMode: "extended",
        text: sql,
        values: [...parameters],
      });
      return POSTGRES_MERGE_ROWS_SCHEMA.parse(rows);
    };
  }

  /** Merges every table, parents first, inside the open transactions. */
  private async transfer(
    options: PostgresMergeOptions,
    { source, target }: PostgresMergeSessions,
  ): Promise<PostgresMergeResult[]> {
    const queries = { source: source.query, target: target.query };
    const merged: {
      result: PostgresMergeResult;
      work: PostgresMergeTableWork;
    }[] = [];

    const found = await this.catalog.tablesOf(queries, options.tables);
    const tables =
      options.filters === undefined || options.filters.size === 0
        ? found
        : await this.limits.limitTables(queries.source, {
            filters: options.filters,
            tables: found,
          });
    const { keys, outside } = await this.links.foreignKeysOf(
      queries.target,
      tables,
    );
    const parents = await this.catalog.tablesOf(queries, outside);
    const linked = await this.links.linkTables(queries, {
      keys,
      parents,
      tables,
    });

    for (const details of await this.links.orderTables(
      queries.target,
      linked,
    )) {
      const work = {
        advance: !options.dryRun,
        cursor: `merge_cursor_${String(merged.length)}`,
        details,
        pageRows: options.pageRows ?? POSTGRES_MERGE_PAGE_ROWS,
        queries,
      };
      merged.push({ result: await this.rows.mergeRows(work), work });
    }
    // A cycle's deferred links point at rows of tables merged after their own.
    const results: PostgresMergeResult[] = [];
    for (const { result, work } of merged) {
      results.push(await this.rows.finishDeferred(work, result));
    }
    return results;
  }

  // 🌎 Public Methods

  /**
   * Merges `tables` from `source` into `target`, parents first, resolving what
   * each gained and changed; a dry run rolls back.
   * @throws PostgresMergeError.
   */
  async merge(options: PostgresMergeOptions): Promise<PostgresMergeResult[]> {
    const filtered = (options.filters?.size ?? 0) > 0;
    const sessions = this.open(options, filtered);

    try {
      await this.begin(sessions, filtered);
      const results = await this.transfer(options, sessions);
      await this.finish(sessions, options.dryRun);
      return results;
    } catch (error) {
      await this.abort(sessions);
      throw this.explain(error, options);
    } finally {
      await this.close(sessions);
    }
  }
}
