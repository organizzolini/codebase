// 🏷️ Types

import type { PostgresMergeTable } from "../../postgresql-merge.types";

/** What `limitTables` limits: the selected tables, and their conditions. */
export interface PostgresMergeLimitInput {
  /** A SQL condition per qualified table name. */
  readonly filters: ReadonlyMap<string, string>;

  readonly tables: readonly PostgresMergeTable[];
}

/** A foreign key between two selected tables, with every column pair. */
export interface PostgresMergeLimitKey {
  readonly child: string;

  /** Each column pair, quoted. */
  readonly columns: readonly { child: string; parent: string }[];

  /** Whether no column of the key accepts NULL. */
  readonly not_null: boolean;

  readonly parent: string;

  /** The parent's name, quoted. */
  readonly parent_name: string;
}

/** A chain of keys from a table up to a filtered one. */
export interface PostgresMergeLimitPath {
  /** The filtered table's condition. */
  readonly condition: string;

  readonly keys: readonly PostgresMergeLimitKey[];
}
