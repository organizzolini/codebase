import type { CalendarEventGroup } from "../../../calendar-groups/calendar-groups.types";

// 🏷️ Types

/**
 * A subgroup and the time its events span.
 */
export interface GroupSpan extends Span {
  group: CalendarEventGroup;
}

/**
 * The lanes of the cluster of overlapping spans being laid out.
 */
export interface LaneState<T extends Span> {
  cluster: PlacedSpan<T>[];
  clusterEnd: number;
  laneEnds: number[];
}

/**
 * Where a span sits in its block: minutes from the block's first start, its height in minutes, and its lane among the lanes beside it.
 */
export interface PlacedSpan<T extends Span> {
  /**
   * Minutes tall, never less than the least it was laid out with.
   */
  height: number;
  item: T;
  lane: number;
  /**
   * How many lanes stand side by side where this span is.
   */
  lanes: number;
  /**
   * Minutes from the earliest start of the block.
   */
  top: number;
}

/**
 * What is laid out in time: anything with a start and an end.
 */
export interface Span {
  end: Date;
  start: Date;
}

/**
 * The spans of a block laid out, and the minutes they need in all.
 */
export interface SpanLayout<T extends Span> {
  minutes: number;
  placed: PlacedSpan<T>[];
}
