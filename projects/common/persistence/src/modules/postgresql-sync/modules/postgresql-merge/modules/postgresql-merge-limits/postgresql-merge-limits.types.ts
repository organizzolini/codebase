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
  readonly child_columns: readonly string[];

  /** Whether no column of the key accepts NULL. */
  readonly not_null: boolean;

  readonly parent: string;
  readonly parent_columns: readonly string[];
}
