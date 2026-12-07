// 🏷️ Types

import type {
  PostgresQuery,
  PostgresUriConnection,
} from "../../../postgresql-utilities/postgresql-utilities.types";
import type { DataSource, QueryRunner } from "typeorm";

/** One row of the column catalog read. */
export interface PostgresMergeColumnRow {
  /** Whether the column is one the rows are matched on. */
  readonly match_key: boolean;

  readonly name: string;

  /** Whether the column is part of the primary key. */
  readonly primary_key: boolean;
}

/** A table's columns, as `merge` reads them from the target. */
export interface PostgresMergeColumns {
  /** Every column an insert can fill: generated columns are left out. */
  readonly all: readonly string[];

  /**
   * The columns that say whether a source row exists in the target: the
   * `<table>_natural_key` unique index's, else the primary key's.
   */
  readonly key: readonly string[];

  /** The primary key's columns, which a matched row keeps from the target. */
  readonly primary: readonly string[];
}

/** What `PostgresqlMergeService.merge` is given. */
export interface PostgresMergeOptions {
  /** Rows fetched from the source and upserted at a time; a default when not given. */
  readonly batchRows?: number | undefined;

  /** Read everything, write nothing: the target's transaction is rolled back. */
  readonly dryRun: boolean;

  /** The database to read rows from. */
  readonly source: PostgresUriConnection;

  /** Schema-qualified table names; see `qualifyTableNames`. */
  readonly tables: readonly string[];

  /** The database to insert new rows into and update existing rows of. */
  readonly target: PostgresUriConnection;
}

/** A way to run a statement on each side of a merge. */
export interface PostgresMergeQueries {
  readonly source: PostgresQuery;
  readonly target: PostgresQuery;
}

/** What merging one table did, or, for a dry run, would do. */
export interface PostgresMergeResult {
  /** Rows the target did not have. */
  readonly inserted: number;

  /** The schema-qualified table. */
  readonly table: string;

  /** Rows the target had, whose values differed from the source's. */
  readonly updated: number;
}

/** One side of a merge: its connection and open transaction. */
export interface PostgresMergeSession {
  readonly dataSource: DataSource;
  readonly runner: QueryRunner;
}

/** Both sides of a merge. */
export interface PostgresMergeSessions {
  readonly source: PostgresMergeSession;
  readonly target: PostgresMergeSession;
}

/** A table's name as reported, as quoted, and its columns. */
export interface PostgresMergeTable {
  readonly columns: PostgresMergeColumns;
  readonly name: string;
  readonly table: string;
}

/** One table's statements, and the two ends to run them on. */
export interface PostgresMergeTableWork {
  /** Rows fetched and upserted at a time. */
  readonly batchRows: number;

  /** The source cursor's name, unique within the transaction. */
  readonly cursor: string;

  /** Opens the cursor over the table, in the source. */
  readonly declare: string;

  /** Read everything, write nothing: sequences stay as they are. */
  readonly dryRun: boolean;

  /** The quoted table, as the statements name it. */
  readonly name: string;

  /** Runs a statement on the source. */
  readonly source: PostgresQuery;

  /** The schema-qualified table, unquoted, as it is reported. */
  readonly table: string;

  /** Runs a statement on the target. */
  readonly target: PostgresQuery;

  /** Inserts or updates a page of rows, in the target. */
  readonly upsert: string;
}
