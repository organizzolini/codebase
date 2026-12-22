import type { TagIndex } from "../../../../../tags/tags.types";
import type { CatalogMeasure } from "../../measures.types";

// 🏷️ Types

/** What the statements measure over each group of events. */
export interface MeasureSqlOptions {
  /** Columns of the distinct values each group counts. */
  columns: readonly string[];
  index: TagIndex;
  measures: readonly CatalogMeasure[];
  /** For each tag a sort reads, each tag's place under it. */
  places: ReadonlyMap<string, readonly (readonly [string, number])[]>;
  /** The CTEs up to `spanned`: an event a row, with its group `k` and span. */
  source: string;
  /** For each tag a group counts, the number of each path beneath it. */
  suffixes: ReadonlyMap<string, readonly (readonly [string, number])[]>;
  /** The zone the start and end columns are read in. */
  timezone: string;
}

/** The statements as they are planned. */
export interface MeasureSqlPlan {
  columns: Map<string, string>;
  /** The aggregates one statement reads together, keyed by progressive-only. */
  plain: Map<boolean, string[]>;
  /** The other statements, each with whether it is progressive-only. */
  separate: [boolean, string][];
}

/** The statements, and the column of each value in their rows. */
export interface MeasureSqlStatements {
  columns: ReadonlyMap<string, string>;
  statements: string[];
}
