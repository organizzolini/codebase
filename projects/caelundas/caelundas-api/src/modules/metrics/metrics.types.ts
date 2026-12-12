import type { EventRecord } from "../events/events.types";
import type { DateRange, EventFilterGroup } from "../filtering/filtering.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { CatalogMetric } from "../measures/measures.types";
import type { TagIndex } from "../tags/tags.types";
import type { MetricGroupEntity } from "./modules/results/metric-group.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** A group in the making: both slots' values. */
export interface MetricsDraft {
  current: (null | number)[] | undefined;
  entity: GraphQLData<MetricGroupEntity>;
  parentId: string;
  previous: (null | number)[] | undefined;
}

/** Measures a group's events, one value a metric. */
export type MetricsMeasurer = (
  events: readonly EventRecord[],
) => (null | number)[];

/** What a metrics query measures, its filter and grouping already cleaned. */
export interface MetricsQuery {
  compareToPrevious: boolean;
  filter: EventFilterGroup | null;
  grouping: readonly EventGroupLevel[];
  index: TagIndex;
  metrics: readonly string[];
  tagRoot: null | string;
  /** Keeps every group of a parent, not only the first it may hold. */
  uncapped?: boolean;
}

/** One group's metrics in one slot. */
export interface MetricsRow {
  id: string;
  key: null | string;
  label: null | string;
  parentId: string;
  path: null | string;
  rank: null | string;
  slot: number;
  values: (null | number)[];
}

/** What the rows of every level and the previews are collected into. */
export interface MetricsRows {
  /** The child groups, each in its host group by `parentId`. */
  children: MetricsRow[];
  levels: MetricsRow[][];
}

/** A stretch of time measured: the days the filter names, and their instants. */
export interface MetricsSpan {
  dates: DateRange;
  /** The instant it stops at, which it does not include. */
  end: number;
  /** The first instant it includes. */
  start: number;
}

/** The span measured and the one of equal length right before it. */
export interface MetricsSpans {
  current: MetricsSpan;
  previous: MetricsSpan | null;
}

/** What the tree is built from. */
export interface MetricsTreeSource {
  /** The child groups, each in its host group by `parentId`. */
  children: readonly MetricsRow[];
  compare: boolean;
  levels: readonly EventGroupLevel[];
  metrics: readonly CatalogMetric[];
  names: ReadonlyMap<string, string>;
  rows: readonly (readonly MetricsRow[])[];
  /** Keeps every group of a parent, not only the first it may hold. */
  uncapped?: boolean;
}
