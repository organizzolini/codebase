// 🏷️ Types

import type {
  PostgresQuery,
  PostgresUriConnection,
} from "../../../postgresql-utilities/postgresql-utilities.types";
import type { DataSource, QueryRunner } from "typeorm";

/** A `pg` client running one statement through the extended protocol. */
export interface PostgresMergeClient {
  query: (config: {
    queryMode: "extended";
    text: string;
    values: unknown[];
  }) => Promise<{ rows: unknown[] }>;
}

/** A table's columns, as `merge` reads them from the target. */
export interface PostgresMergeColumns {
  /** Every column an insert can fill: generated columns are left out. */
  readonly all: readonly string[];

  /**
   * The columns that say whether a source row exists in the target: the
   * `<table>_natural_key` unique index's, else the primary key's.
   */
  readonly matchKey: readonly string[];

  /** The columns that accept NULL. */
  readonly nullable: readonly string[];

  /** The primary key's columns, which a matched row keeps from the target. */
  readonly primary: readonly string[];
}

/** A child column translated to the target's parent ids. */
export interface PostgresMergeLink {
  readonly column: string;

  /** Deferred: a self-reference or cycle key no earlier page can resolve, written last. */
  readonly deferred: boolean;

  /** The temporary table mapping the parent's source ids to its target ids. */
  readonly map: string;

  /** The schema-qualified parent, as it is reported. */
  readonly parent: string;
}

/** What `PostgresqlMergeService.merge` is given. */
export interface PostgresMergeOptions {
  /** Read everything, write nothing: the target's transaction is rolled back. */
  readonly dryRun: boolean;

  /** A SQL condition per qualified table, limiting the rows copied. */
  readonly filters?: ReadonlyMap<string, string> | undefined;

  /** Rows fetched from the source and upserted per page; a default when not given. */
  readonly pageRows?: number | undefined;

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

  /** Runs a statement in the open transaction. */
  readonly query: PostgresQuery;

  readonly runner: QueryRunner;
}

/** Both sides of a merge. */
export interface PostgresMergeSessions {
  readonly source: PostgresMergeSession;
  readonly target: PostgresMergeSession;
}

/** A table's names, columns, and translated keys. */
export interface PostgresMergeTable {
  readonly columns: PostgresMergeColumns;

  /** The condition the source rows copied must meet; every row when absent. */
  readonly limit?: string | undefined;

  /** Foreign keys translated through a parent's id map. */
  readonly links: readonly PostgresMergeLink[];

  /** The id map of this table's rows, when another table's key points at it. */
  readonly map: string | undefined;

  readonly name: string;
  readonly table: string;
}
