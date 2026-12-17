import type { EventRecord } from "../../../../../events/modules/calendar-events/calendar-events.types";
import type { TagIndex } from "../../../../../events/modules/tags/tags.types";
import type { AggregateKind, EventReader } from "../../measures.types";
import type { MetricUnit } from "../catalog-builder/metric-unit.entities";

// 🏷️ Types

/** What a measure reads of the events it measures. */
export interface AggregateContext {
  index: TagIndex;
  /** Whether the group lies inside a During period. */
  isPeriod: boolean;
  /** The span the clipped measures cut events to, in epoch milliseconds. */
  span: MeasuredSpan;
  /** Limits the tags counted to those beneath this tag. */
  tagRoot: null | string;
}

/** One kind's aggregate over a group's events. */
export type Aggregator = (
  events: readonly EventRecord[],
  measure: Readonly<{ argument: null | number; read: EventReader | null }>,
  context: AggregateContext,
) => null | number;

/** What a metric reads over no events: a number, or none. */
export type EmptyValue = null | number;

/** A half-open span of time, in epoch milliseconds. */
export interface MeasuredSpan {
  end: number;
  start: number;
}

/** How a measure is computed from events, keyed by its slug. */
export interface MeasureSpec {
  aggregate: AggregateKind;
  /** The percentile of a progressive-percentile, 0 to 1. */
  argument?: number | undefined;
  /** Narrows it to the events that last. */
  progressiveOnly?: boolean | undefined;
  /** What it reads of an event; none for the kinds that read the event whole. */
  read?: EventReader | undefined;
  /** What it is measured in, checked against its row. */
  unit: MetricUnit;
}
