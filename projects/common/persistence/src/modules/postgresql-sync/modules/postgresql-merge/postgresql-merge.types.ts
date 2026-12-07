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

  /** Whether the column accepts NULL. */
  readonly nullable: boolean;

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

  /** The columns that accept NULL. */
  readonly nullable: readonly string[];

  /** The primary key's columns, which a matched row keeps from the target. */
  readonly primary: readonly string[];
}

/** A foreign key, by its first column when it has several. */
export interface PostgresMergeForeignKey {
  readonly child: string;
  readonly child_column: string;

  /** The constraint's name. */
  readonly name: string;

  readonly nullable: boolean;
  readonly parent: string;
  readonly parent_column: string;

  /** How many columns the key has. */
  readonly width: number;
}

/** A child column whose source values are translated to the target's ids of its parent. */
export interface PostgresMergeLink {
  readonly column: string;

  /** Written in a second pass: a self-reference or cycle key no earlier page can resolve. */
  readonly deferred: boolean;

  /** The temporary table mapping the parent's source ids to its target ids. */
  readonly map: string;

  /** The schema-qualified parent, as it is reported. */
  readonly parent: string;
}

/** The foreign keys that translate, which of them close a cycle, and the id maps. */
export interface PostgresMergeLinkContext {
  /** Keys between selected tables that a path of keys leads back to. */
  readonly cyclic: ReadonlySet<PostgresMergeForeignKey>;

  readonly keys: readonly PostgresMergeForeignKey[];
  readonly maps: ReadonlyMap<string, string>;
}

/** What `linkTables` links: the foreign keys, and the tables they join. */
export interface PostgresMergeLinkInput {
  readonly keys: readonly PostgresMergeForeignKey[];

  /** Parents outside the selection, which are only read. */
  readonly parents: readonly PostgresMergeTable[];

  readonly tables: readonly PostgresMergeTable[];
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

/** One page of source rows as JSON text, and what it is checked against. */
export interface PostgresMergePage {
  /** The rows, as a JSON array. */
  readonly page: string;

  /** Runs a statement on the target. */
  readonly query: PostgresQuery;

  readonly statements: PostgresMergeStatements;
  readonly table: string;
}

/** A cursor to page through on the source. */
export interface PostgresMergePages {
  readonly batchRows: number;
  readonly cursor: string;
  readonly declare: string;
  readonly query: PostgresQuery;
}

/** A parent that is only read, with the child and link that reference it. */
export interface PostgresMergeParent {
  readonly child: PostgresMergeTable;
  readonly link: PostgresMergeLink;
  readonly parent: PostgresMergeTable;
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

/** The statements one table is merged with, built once from its columns and links. */
export interface PostgresMergeStatements {
  /** Finds new rows whose primary key a different target row holds; none when key and primary key are one. */
  readonly collision: string | undefined;

  /** Opens the source cursor over the table. */
  readonly declare: string;

  /** Opens the source cursor over the deferred references. */
  readonly deferred: string;

  /** Records a page in the table's id map, when another table points at it. */
  readonly fill: string | undefined;

  /** One per deferred reference: writes it, in the target. */
  readonly refreshes: readonly string[];

  /** One per translated reference: finds values no parent row answers. */
  readonly unresolved: readonly {
    readonly link: PostgresMergeLink;
    readonly sql: string;
  }[];

  /** Inserts or updates a page of rows, in the target. */
  readonly upsert: string;
}

/** A table's name as reported, as quoted, its columns, and the keys it translates. */
export interface PostgresMergeTable {
  readonly columns: PostgresMergeColumns;

  /** Foreign keys translated through a parent's id map. */
  readonly links: readonly PostgresMergeLink[];

  /** The id map of this table's rows, when another table's key points at it. */
  readonly map: string | undefined;

  readonly name: string;
  readonly table: string;
}

/** One table's rows to merge, and the two ends to run them on. */
export interface PostgresMergeTableWork {
  /** Rows fetched and upserted at a time. */
  readonly batchRows: number;

  /** The source cursor's name, unique within the transaction. */
  readonly cursor: string;

  readonly details: PostgresMergeTable;
  readonly queries: PostgresMergeQueries;
}
