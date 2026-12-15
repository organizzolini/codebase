import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../../../../query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarGroupReference } from "../../../../../query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * The time a group card fills: a block, or a subgroup's span.
 */
export type CalendarCardBox = "block" | "span";

/**
 * A hour-grid block of the events that run together.
 */
export interface EventGroupCalendarBlockDrawing {
  /**
   * Whether the block lists its events beneath its pill.
   */
  expanded: boolean;
  /**
   * The tag roots and derived fields the grouping names.
   */
  fields: readonly EventGroupField[];
  group: CalendarGroupReference | EventGroupNode;
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[] | undefined;
  /**
   * The events the block merges.
   */
  members: readonly CalendarEventRecord[];
  timeZone: string;
  variant: "block";
}

/**
 * A pill that opens in place into the group's event card.
 */
export interface EventGroupCalendarCardDrawing {
  group: EventGroupNode;
  isOpen: boolean;
  /**
   * Whether the card sits inside another group's, which outlines it in its color.
   */
  nested: boolean;
  onToggle: () => void;
  variant: "card";
}

/**
 * A group as an hour-grid block, or a card opening in place.
 */
export type EventGroupCalendarDrawing =
  | EventGroupCalendarBlockDrawing
  | EventGroupCalendarCardDrawing;

/**
 * A subgroup and the time its events span.
 */
export interface GroupSpan extends Span {
  group: EventGroupNode;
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
