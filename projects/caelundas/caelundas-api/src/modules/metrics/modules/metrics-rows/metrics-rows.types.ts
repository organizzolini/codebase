import type { EventRecord } from "../../../events/modules/calendar-events/calendar-events.types";
import type { DateRange } from "../../../events/modules/filtering/filtering.types";

// 🏷️ Types

/** Measures a group's events inside its days, one value a metric. */
export type MetricsMeasurer = (
  events: readonly EventRecord[],
  days?: DateRange,
) => (null | number)[];

/** One group's metrics in one slot. */
export interface MetricsRow {
  id: string;
  key: null | string;
  label: string;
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
