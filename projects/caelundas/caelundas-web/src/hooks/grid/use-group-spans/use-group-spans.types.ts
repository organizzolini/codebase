import type {
  GroupSpan,
  PlacedSpan,
  Span,
  SpanLayout,
} from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.types";
import type { CalendarEventGroup } from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * Sizes and styles the spans of a group block.
 */
export interface UseGroupSpansResult {
  /**
   * The minutes an open block needs: its header and the room its events take laid out in lanes, never past the cap.
   */
  getOpenBlockMinutes: (
    members: readonly Span[],
    extraHeaders?: number,
  ) => number;
  /**
   * The spans of subgroups: each from its earliest start to its latest end.
   */
  getSpansOf: (groups: readonly CalendarEventGroup[]) => GroupSpan[];
  /**
   * Positions a placed span in its block by percent: down by its start, tall by its minutes, across by its lane.
   */
  getSpanStyle: <T extends Span>(
    placed: Readonly<PlacedSpan<T>>,
    minutes: number,
  ) => CSSProperties;
  /**
   * Lays spans out as a time grid: at their start and length, in lanes where they overlap.
   */
  placeSpans: <T extends Span>(
    items: readonly T[],
    minimumMinutes: number,
  ) => SpanLayout<T>;
  // TODO: Declare what the hook returns.
}
