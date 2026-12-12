import type { CalendarEventGroup } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";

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

/** A span's place in its block: start offset, height and lane. */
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

/** Anything laid out in time, with a start and an end. */
export interface Span {
  end: Date;
  start: Date;
}

/** A block's laid-out spans and the minutes they need. */
export interface SpanLayout<T extends Span> {
  minutes: number;
  placed: PlacedSpan<T>[];
}
