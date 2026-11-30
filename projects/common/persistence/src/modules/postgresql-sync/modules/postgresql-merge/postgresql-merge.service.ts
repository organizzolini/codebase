import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { quotePostgresTable } from "../../../postgresql-utilities/postgresql-truncate.utilities";
import { maskPostgresCredentials } from "../../../postgresql-utilities/postgresql-utilities.utilities";

import {
  mergeFailedMessage,
  missingPrimaryKeyMessage,
  POSTGRES_MERGE_BATCH_ROWS,
  POSTGRES_MERGE_BATCH_SCHEMA,
  POSTGRES_MERGE_COLUMNS_SCHEMA,
  POSTGRES_MERGE_COLUMNS_SQL,
  POSTGRES_MERGE_REFERENCES_SCHEMA,
  POSTGRES_MERGE_REFERENCES_SQL,
  POSTGRES_MERGE_ROWS_SCHEMA,
  POSTGRES_MERGE_UPSERT_SCHEMA,
  PostgresMergeError,
} from "./postgresql-merge.constants";
import {
  orderParentsFirst,
  readBatchSql,
  upsertBatchSql,
} from "./postgresql-merge.utilities";

import type {
  PostgresQuery,
  PostgresUriConnection,
} from "../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresMergeOptions,
  PostgresMergeResult,
  PostgresMergeSession,
  PostgresMergeSessions,
  PostgresMergeTable,
  PostgresMergeTableWork,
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

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Rolls the target back after a failure, when its transaction is still open. */
  private async abort({ target }: PostgresMergeSessions): Promise<void> {
    if (target.runner.isTransactionActive) {
      await target.runner.rollbackTransaction();
    }
  }

  /** Connects both, then opens the transactions: a snapshot of the source, and the target's own. */
  private async begin({
    source,
    target,
  }: PostgresMergeSessions): Promise<void> {
    await Promise.all([
      source.dataSource.initialize(),
      target.dataSource.initialize(),
    ]);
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

  /**
   * Each table with the columns the target lets an insert fill, and its key.
   * @throws PostgresMergeError naming every table with no primary key.
   */
  private async columnsOf(
    query: PostgresQuery,
    quoted: ReadonlyMap<string, string>,
  ): Promise<PostgresMergeTable[]> {
    const tables: PostgresMergeTable[] = [];
    const withoutKey: string[] = [];

    for (const [table, name] of quoted) {
      const rows = POSTGRES_MERGE_COLUMNS_SCHEMA.parse(
        await query(POSTGRES_MERGE_COLUMNS_SQL, [name]),
      );
      const columns = {
        all: rows.map(({ name: column }) => column),
        key: rows
          .filter(({ primary_key }) => primary_key)
          .map(({ name: column }) => column),
      };
      if (columns.key.length === 0) withoutKey.push(table);
      tables.push({ columns, name, table });
    }

    if (withoutKey.length > 0) {
      throw new PostgresMergeError(missingPrimaryKeyMessage(withoutKey));
    }
    return tables;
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
    return { dataSource, runner: dataSource.createQueryRunner() };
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
        maskPostgresCredentials(
          maskPostgresCredentials(detail, source.password),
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

  /** Reads a table from the source a page at a time and upserts each page into the target. */
  private async mergeTable({
    read,
    source,
    table,
    target,
    upsert,
  }: PostgresMergeTableWork): Promise<PostgresMergeResult> {
    let inserted = 0;
    let updated = 0;

    for (let offset = 0; ; offset += POSTGRES_MERGE_BATCH_ROWS) {
      const batch = POSTGRES_MERGE_BATCH_SCHEMA.parse(
        await source(read, [POSTGRES_MERGE_BATCH_ROWS, offset]),
      );
      if (batch.count > 0) {
        const written = POSTGRES_MERGE_UPSERT_SCHEMA.parse(
          await target(upsert, [batch.rows]),
        );
        const added = written.filter((row) => row.inserted).length;
        inserted += added;
        updated += written.length - added;
      }
      if (batch.count < POSTGRES_MERGE_BATCH_ROWS) break;
    }
    return { inserted, table, updated };
  }

  /** A session on each side, none yet connected. */
  private open({
    source,
    target,
  }: PostgresMergeOptions): PostgresMergeSessions {
    return { source: this.connect(source), target: this.connect(target) };
  }

  /** The tables with parents first, by the foreign keys the target holds. */
  private async orderOf(
    query: PostgresQuery,
    details: readonly PostgresMergeTable[],
  ): Promise<PostgresMergeTable[]> {
    const references = POSTGRES_MERGE_REFERENCES_SCHEMA.parse(
      await query(POSTGRES_MERGE_REFERENCES_SQL, [
        details.map(({ name }) => name),
      ]),
    );
    const order = orderParentsFirst(
      details.map(({ table }) => table),
      references,
    );
    return details.toSorted(
      (left, right) => order.indexOf(left.table) - order.indexOf(right.table),
    );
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
    { tables }: PostgresMergeOptions,
    { source, target }: PostgresMergeSessions,
  ): Promise<PostgresMergeResult[]> {
    const queries = {
      source: this.queryOn(source.runner),
      target: this.queryOn(target.runner),
    };
    const quoted = new Map<string, string>();
    for (const table of tables) quoted.set(table, quotePostgresTable(table));
    const ordered = await this.orderOf(
      queries.target,
      await this.columnsOf(queries.target, quoted),
    );
    const results: PostgresMergeResult[] = [];

    for (const { columns, name, table } of ordered) {
      results.push(
        await this.mergeTable({
          read: readBatchSql(name, columns),
          source: queries.source,
          table,
          target: queries.target,
          upsert: upsertBatchSql(name, columns),
        }),
      );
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
