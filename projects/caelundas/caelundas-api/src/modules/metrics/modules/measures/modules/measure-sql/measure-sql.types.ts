import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { EventsBinder } from "../../../../../filtering/modules/events-binder/events-binder.entities";
import type { AggregateKind, CatalogMeasure } from "../../measures.types";

// 🏷️ Types

/** A column's name and its SQL. */
export type Column = readonly [name: string, sql: string];

/** What is measured over each group of events. */
export interface MeasureSqlOptions {
  /** The attributes whose distinct values each group counts. */
  attributes: readonly string[];
  binder: EventsBinder;
  /** Columns of the distinct values each group counts. */
  columns: readonly string[];
  index: AttributeIndex;
  /** The columns of `grouping` holding the group keys. */
  keys: readonly string[];
  measures: readonly CatalogMeasure[];
  /** Each attribute a sort reads, with its place's column in `grouping`. */
  places: ReadonlyMap<string, string>;
  /** The group's start or end, when a sort reads it. */
  sorts: ReadonlySet<string>;
  /** The length of the read's span, for a group of no event. */
  spanLength: string;
  /** The read's zone, as SQL. */
  zone: string;
}

/** The select of `measures`, and its columns beside the keys and measures. */
export interface MeasureSqlRelation {
  carried: readonly string[];
  sql: string;
}

/** The kinds one aggregate of the group's rows gives; the others join a subquery. */
export type PlainAggregateKind = Exclude<
  AggregateKind,
  "clipped-union" | "distinct-attributes" | "union"
>;
