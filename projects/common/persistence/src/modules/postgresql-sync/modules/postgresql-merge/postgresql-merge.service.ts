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
  PostgresMergeColumns,
  PostgresMergeOptions,
  PostgresMergeResult,
  PostgresMergeSession,
  PostgresMergeSessions,
  PostgresMergeTableWork,
} from "./postgresql-merge.types";
import type { QueryRunner } from "typeorm";

/**
 * Merges tables from one database into another: rows the target lacks are
 * inserted, rows it has whose values differ are updated, and nothing is ever
 * deleted. Rows travel as JSON text that Postgres itself writes and reads, so
 * no value is converted through JavaScript. The whole merge is one
 * transaction on the target, read from one snapshot of the source.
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
   * Each table's columns the target lets an insert fill, and its primary key.
   * @throws PostgresMergeError naming every table with no primary key.
   */
  private async columnsOf(
    query: PostgresQuery,
    quoted: ReadonlyMap<string, string>,
  ): Promise<Map<string, PostgresMergeColumns>> {
    const columns = new Map<string, PostgresMergeColumns>();

    for (const [table, name] of quoted) {
      const rows = POSTGRES_MERGE_COLUMNS_SCHEMA.parse(
        await query(POSTGRES_MERGE_COLUMNS_SQL, [name]),
      );
      columns.set(table, {
        all: rows.map(({ name: column }) => column),
        key: rows
          .filter(({ primary_key }) => primary_key)
          .map(({ name: column }) => column),
      });
    }

    const withoutKey = [...quoted.keys()].filter(
      (table) => columns.get(table)?.key.length === 0,
    );
    if (withoutKey.length > 0) {
      throw new PostgresMergeError(missingPrimaryKeyMessage(withoutKey));
    }
    return columns;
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
    quoted: ReadonlyMap<string, string>,
  ): Promise<string[]> {
    const references = POSTGRES_MERGE_REFERENCES_SCHEMA.parse(
      await query(POSTGRES_MERGE_REFERENCES_SQL, [[...quoted.values()]]),
    );
    return orderParentsFirst([...quoted.keys()], references);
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
    const columns = await this.columnsOf(queries.target, quoted);
    const results: PostgresMergeResult[] = [];

    for (const table of await this.orderOf(queries.target, quoted)) {
      const tableColumns = columns.get(table);
      const name = quoted.get(table);
      if (tableColumns === undefined || name === undefined) continue;
      results.push(
        await this.mergeTable({
          read: readBatchSql(name, tableColumns),
          source: queries.source,
          table,
          target: queries.target,
          upsert: upsertBatchSql(name, tableColumns),
        }),
      );
    }
    return results;
  }

  // 🌎 Public Methods

  /**
   * Merges `tables` from `source` into `target`, parents before their
   * children, and resolves what each table gained and changed. A dry run does
   * all of it and rolls the target back.
   * @throws PostgresMergeError, with nothing written, when a table has no
   * primary key or the database refuses a row.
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
