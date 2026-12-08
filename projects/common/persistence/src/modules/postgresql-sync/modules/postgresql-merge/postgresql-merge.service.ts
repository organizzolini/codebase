import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import { PostgresqlMergeReferencesService } from "./modules/postgresql-merge-references/postgresql-merge-references.service";
import { PostgresqlMergeSqlService } from "./modules/postgresql-merge-sql/postgresql-merge-sql.service";
import {
  columnMismatchMessage,
  mergeFailedMessage,
  missingMatchKeyMessage,
  nullsDistinctNaturalKeyMessage,
  POSTGRES_MERGE_BATCH_ROWS,
  POSTGRES_MERGE_COLUMNS_SCHEMA,
  POSTGRES_MERGE_COLUMNS_SQL,
  POSTGRES_MERGE_NATURAL_KEY_SCHEMA,
  POSTGRES_MERGE_NATURAL_KEY_SQL,
  POSTGRES_MERGE_REFERENCES_SCHEMA,
  POSTGRES_MERGE_REFERENCES_SQL,
  POSTGRES_MERGE_ROWS_SCHEMA,
  POSTGRES_MERGE_SEQUENCES_SCHEMA,
  POSTGRES_MERGE_SEQUENCES_SQL,
  PostgresMergeError,
  unusableNaturalKeyMessage,
} from "./postgresql-merge.constants";

import type {
  PostgresQuery,
  PostgresUriConnection,
} from "../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresMergeColumnRow,
  PostgresMergeColumns,
  PostgresMergeOptions,
  PostgresMergeQueries,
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

  constructor(
    private readonly credentials: PostgresqlCredentialsService,
    private readonly references: PostgresqlMergeReferencesService,
    private readonly sql: PostgresqlMergeSqlService,
    private readonly tableNames: PostgresqlTablesService,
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

  /**
   * Refuses a `<table>_natural_key` index that cannot match rows.
   * @throws PostgresMergeError for a partial, expression, invalid, non-unique
   * or NULL-distinct natural key over nullable columns.
   */
  private async checkNaturalKey(
    query: PostgresQuery,
    table: string,
    name: string,
  ): Promise<void> {
    const [index] = POSTGRES_MERGE_NATURAL_KEY_SCHEMA.parse(
      await query(POSTGRES_MERGE_NATURAL_KEY_SQL, [name]),
    );
    if (index?.unusable === true) {
      throw new PostgresMergeError(
        unusableNaturalKeyMessage(table, index.index_name),
      );
    }
    if (index?.nulls_distinct === true) {
      throw new PostgresMergeError(
        nullsDistinctNaturalKeyMessage(table, index.index_name),
      );
    }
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
   * Each table with its fillable columns and key.
   * @throws PostgresMergeError for columns that differ, or no natural or primary key.
   */
  private async columnsOf(
    queries: PostgresMergeQueries,
    names: readonly string[],
  ): Promise<PostgresMergeTable[]> {
    const tables: PostgresMergeTable[] = [];
    const mismatches: string[] = [];
    const withoutKey: string[] = [];

    for (const table of names) {
      const name = this.tableNames.quotePostgresTable(table);
      await this.checkNaturalKey(queries.target, table, name);
      const { columns, mismatch } = await this.describe(queries, table, name);
      if (mismatch !== undefined) mismatches.push(mismatch);
      if (columns.key.length === 0) withoutKey.push(table);
      tables.push({ columns, links: [], map: undefined, name, table });
    }

    if (mismatches.length > 0) {
      throw new PostgresMergeError(mismatches.join("\n"));
    }
    if (withoutKey.length > 0) {
      throw new PostgresMergeError(missingMatchKeyMessage(withoutKey));
    }
    return tables;
  }

  /** The names of the columns whose `flag` is set. */
  private columnsWhere(
    columns: readonly PostgresMergeColumnRow[],
    flag: "match_key" | "nullable" | "primary_key",
  ): string[] {
    const names: string[] = [];
    for (const column of columns) {
      if (column[flag]) names.push(column.name);
    }
    return names;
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

  /** A table's columns as the target has them, and how they differ from the source's, if they do. */
  private async describe(
    queries: PostgresMergeQueries,
    table: string,
    name: string,
  ): Promise<{ columns: PostgresMergeColumns; mismatch: string | undefined }> {
    const target = POSTGRES_MERGE_COLUMNS_SCHEMA.parse(
      await queries.target(POSTGRES_MERGE_COLUMNS_SQL, [name]),
    );
    const source = POSTGRES_MERGE_COLUMNS_SCHEMA.parse(
      await queries.source(POSTGRES_MERGE_COLUMNS_SQL, [name]),
    );
    const sourceNames = source.map(({ name: column }) => column);
    const targetNames = target.map(({ name: column }) => column);
    const onlySource = sourceNames.filter(
      (column) => !targetNames.includes(column),
    );
    const onlyTarget = targetNames.filter(
      (column) => !sourceNames.includes(column),
    );

    return {
      columns: {
        all: targetNames,
        key: this.columnsWhere(target, "match_key"),
        nullable: this.columnsWhere(target, "nullable"),
        primary: this.columnsWhere(target, "primary_key"),
      },
      mismatch:
        onlySource.length > 0 || onlyTarget.length > 0
          ? columnMismatchMessage(table, onlySource, onlyTarget)
          : undefined,
    };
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

  /** The index of the first table with no parent still waiting, else the first. */
  private nextIndex(
    remaining: readonly string[],
    parentsOf: ReadonlyMap<string, ReadonlySet<string>>,
    waiting: ReadonlySet<string>,
  ): number {
    for (const [index, table] of remaining.entries()) {
      let blocked = false;
      for (const parent of parentsOf.get(table) ?? []) {
        blocked ||= waiting.has(parent);
      }
      if (!blocked) return index;
    }
    return 0;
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
    const order = this.orderParentsFirst(
      details.map(({ table }) => table),
      this.references.withoutDeferred(references, details),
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
    options: PostgresMergeOptions,
    { source, target }: PostgresMergeSessions,
  ): Promise<PostgresMergeResult[]> {
    const queries = { source: source.query, target: target.query };
    const tables = await this.columnsOf(queries, options.tables);
    const { keys, outside } = await this.references.foreignKeysOf(
      queries.target,
      tables,
    );
    const parents = await this.columnsOf(queries, outside);
    const linked = await this.references.linkTables(queries, {
      keys,
      parents,
      tables,
    });
    const merged: {
      result: PostgresMergeResult;
      work: PostgresMergeTableWork;
    }[] = [];

    for (const details of await this.orderOf(queries.target, linked)) {
      const work = {
        batchRows: options.batchRows ?? POSTGRES_MERGE_BATCH_ROWS,
        cursor: `merge_cursor_${String(merged.length)}`,
        details,
        queries,
      };
      merged.push({ result: await this.references.mergeRows(work), work });
      // Sequences are not transactional, so a dry run must not move them.
      if (!options.dryRun) {
        await this.advanceSequences(queries.target, details.name);
      }
    }
    // A cycle's deferred keys point at rows of tables merged after their own.
    const results: PostgresMergeResult[] = [];
    for (const { result, work } of merged) {
      results.push(await this.references.finishDeferred(work, result));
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

  /**
   * `tables` with each parent before its children, else in the given order; a
   * reference cycle keeps its given order after the rest.
   */
  orderParentsFirst(
    tables: readonly string[],
    references: readonly { child: string; parent: string }[],
  ): string[] {
    const parentsOf = new Map<string, Set<string>>();
    for (const { child, parent } of references) {
      parentsOf.set(child, (parentsOf.get(child) ?? new Set()).add(parent));
    }

    const ordered: string[] = [];
    const remaining = [...tables];
    const waiting = new Set(tables);

    while (remaining.length > 0) {
      const picked = remaining.splice(
        this.nextIndex(remaining, parentsOf, waiting),
        1,
      );
      ordered.push(...picked);
      for (const table of picked) waiting.delete(table);
    }
    return ordered;
  }
}
