// 🏷️ Types

import type {
  PostgresQuery,
  PostgresUriConnection,
} from "../../../postgresql-utilities/postgresql-utilities.types";
import type { DataSource, QueryRunner } from "typeorm";

/** A table's columns, as `merge` reads them from the target. */
export interface PostgresMergeColumns {
  /** Every column an insert can fill: generated columns are left out. */
  readonly all: readonly string[];

  /** The primary key's columns, which say whether a source row exists in the target. */
  readonly key: readonly string[];
}

/** What `PostgresqlMergeService.merge` is given. */
export interface PostgresMergeOptions {
  /** Read everything, write nothing: the target's transaction is rolled back. */
  readonly dryRun: boolean;

  /** The database to read rows from. */
  readonly source: PostgresUriConnection;

  /** Schema-qualified table names; see `qualifyTableNames`. */
  readonly tables: readonly string[];

  /** The database to insert new rows into and update existing rows of. */
  readonly target: PostgresUriConnection;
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

/** One table's statements and the two ends to run them on. */
export interface PostgresMergeTableWork {
  /** Reads a page of the table, from the source. */
  readonly read: string;

  /** Runs a statement on the source. */
  readonly source: PostgresQuery;

  /** The schema-qualified table, unquoted, as it is reported. */
  readonly table: string;

  /** Runs a statement on the target. */
  readonly target: PostgresQuery;

  /** Inserts or updates a page of rows, in the target. */
  readonly upsert: string;
}
