import type { TagIndex } from "../../../../../tags/tags.types";
import type { CatalogMeasure } from "../../measures.types";

// 🏷️ Types

/** What is measured over each group of events. */
export interface MeasureSqlOptions {
  /** Columns of the distinct values each group counts. */
  columns: readonly string[];
  index: TagIndex;
  measures: readonly CatalogMeasure[];
  /** For each tag a sort reads, the column of each event's place under it. */
  places: ReadonlyMap<string, string>;
  /** The day spans each group counts the events running through. */
  spans: readonly Readonly<{ first: string; last: string }>[];
  /** The tags whose paths beneath each group counts. */
  tags: readonly string[];
}

/** The groupings as they are planned. */
export interface MeasureSqlPlan {
  columns: Map<string, string>;
  /** The slots counting every tag of each event. */
  counted: string[];
  /** The intervals one window covers, as `values` rows. */
  covered: string[];
  /** The columns the distinct and covered groupings give. */
  pivoted: string[];
  /** The aggregates of a group's rows. */
  plain: string[];
  /** Each tag and the number its column counts it as, as `values` rows. */
  tagged: string[];
  /** The values of each event counted distinct, by slot. */
  valued: Readonly<{ slot: string; value: string }>[];
}

/** The CTEs, and the column of each value in `measured`. */
export interface MeasureSqlRelations {
  clauses: string[];
  columns: ReadonlyMap<string, string>;
  /** The columns of `measured` beside its group. */
  values: string[];
}
