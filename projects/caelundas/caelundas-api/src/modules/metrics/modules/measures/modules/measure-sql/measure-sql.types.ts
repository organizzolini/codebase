import type { TagIndex } from "../../../../../tags/tags.types";
import type { CatalogMeasure } from "../../measures.types";

// 🏷️ Types

/** A column's name and its SQL. */
export type Column = readonly [name: string, sql: string];

/** What is measured over each group of events. */
export interface MeasureSqlOptions {
  /** Columns of the distinct values each group counts. */
  columns: readonly string[];
  index: TagIndex;
  /** Whether During keys are measured over their own periods. */
  isSpanned: boolean;
  /** The columns of `grouping` holding the group keys. */
  keys: readonly string[];
  /** The tag links, joined to `grouping e`. */
  links: string;
  measures: readonly CatalogMeasure[];
  /** Each tag a sort reads, with its place's column in `grouping`. */
  places: ReadonlyMap<string, string>;
  /** The group's start or end, when a sort reads it. */
  sorts: ReadonlySet<string>;
  /** The length of the read's span, for a group of no event. */
  spanLength: string;
  /** The tags whose paths beneath each group counts. */
  tags: readonly string[];
  /** The read's zone, as SQL. */
  zone: () => string;
}

/** The select of `measures`, and its columns beside the keys and measures. */
export interface MeasureSqlRelation {
  carried: readonly string[];
  sql: string;
}
