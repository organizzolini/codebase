import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";

import { PostgresqlMergeCatalogService } from "./modules/postgresql-merge-catalog/postgresql-merge-catalog.service";
import { PostgresqlMergeLinksService } from "./modules/postgresql-merge-links/postgresql-merge-links.service";
import { PostgresqlMergeRowsService } from "./modules/postgresql-merge-rows/postgresql-merge-rows.service";
import { PostgresqlMergeSqlService } from "./modules/postgresql-merge-sql/postgresql-merge-sql.service";
import {
  mergeFailedMessage,
  POSTGRES_MERGE_PAGE_ROWS,
  POSTGRES_MERGE_ROWS_SCHEMA,
  POSTGRES_MERGE_SEQUENCES_SCHEMA,
  POSTGRES_MERGE_SEQUENCES_SQL,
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
    private readonly links: PostgresqlMergeLinksService,
    private readonly rows: PostgresqlMergeRowsService,
    private readonly sql: PostgresqlMergeSqlService,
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

  /** Moves each sequence the table draws from past its rows, never back. */
  private async advanceSequences(
    query: PostgresQuery,
    name: string,
  ): Promise<void> {
    const sequences = POSTGRES_MERGE_SEQUENCES_SCHEMA.parse(
      await query(POSTGRES_MERGE_SEQUENCES_SQL, [name]),
    );

    for (const { name: column, sequence } of sequences) {
      await query(
        `SELECT setval($1::regclass, counted.maximum) FROM (SELECT max(${this.sql.quoteIdentifier(column)}) AS maximum FROM ${name}) AS counted WHERE counted.maximum IS NOT NULL AND counted.maximum > coalesce(pg_sequence_last_value($1::regclass), 0)`,
        [sequence],
      );
    }
  }

  /** Connects both, then opens the transactions: a snapshot of the source, and the target's own. */
  private async begin({
    source,
    target,
  }: PostgresMergeSessions): Promise<void> {
    // One after the other: a failure of the first leaves nothing connecting.
    await source.dataSource.initialize();
    await target.dataSource.initialize();
    await source.runner.startTransaction("REPEATABLE READ");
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
  private connect({
    database,
    host,
    password,
    port,
    username,
  }: PostgresUriConnection): PostgresMergeSession {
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
    return { dataSource, query: this.queryOn(runner), runner };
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
  private open({
    source,
    target,
  }: PostgresMergeOptions): PostgresMergeSessions {
    return { source: this.connect(source), target: this.connect(target) };
  }

  /** Runs SQL on `runner`, resolving its rows. */
  private queryOn(runner: QueryRunner): PostgresQuery {
    return async (sql, parameters = []) =>
      POSTGRES_MERGE_ROWS_SCHEMA.parse(
        await runner.query(sql, [...parameters]),
      );
  }

  /** Merges every table, parents first, inside the open transactions. */
  private async transfer(
    options: PostgresMergeOptions,
    { source, target }: PostgresMergeSessions,
  ): Promise<PostgresMergeResult[]> {
    const queries = { source: source.query, target: target.query };
    const tables = await this.catalog.tablesOf(queries, options.tables);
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
    const merged: {
      result: PostgresMergeResult;
      work: PostgresMergeTableWork;
    }[] = [];

    for (const details of await this.links.orderTables(
      queries.target,
      linked,
    )) {
      const work = {
        cursor: `merge_cursor_${String(merged.length)}`,
        details,
        pageRows: options.pageRows ?? POSTGRES_MERGE_PAGE_ROWS,
        queries,
      };
      merged.push({ result: await this.rows.mergeRows(work), work });
      // Sequences are not transactional, so a dry run must not move them.
      if (!options.dryRun) {
        await this.advanceSequences(queries.target, details.name);
      }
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
    const sessions = this.open(options);

    try {
      await this.begin(sessions);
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
