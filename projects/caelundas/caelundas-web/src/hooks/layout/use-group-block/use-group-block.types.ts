import type {
  GroupSpan,
  PlacedSpan,
  Span,
  SpanLayout,
} from "../../../components/layouts/layout-calendar-week/components/calendar-group-block/calendar-group-block.types";
import type { CalendarEventGroup } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What group block gives.
 */
export interface UseGroupBlockResult {
  /**
   * The minutes an open block needs: its header and the room.
   */
  getOpenBlockMinutes: (
    members: readonly Span[],
    extraHeaders?: number,
  ) => number;
  /**
   * The spans of subgroups: each from its earliest start.
   */
  getSpansOf: (groups: readonly CalendarEventGroup[]) => GroupSpan[];
  /**
   * Positions a placed span in its block by percent: down.
   */
  getSpanStyle: <T extends Span>(
    placed: Readonly<PlacedSpan<T>>,
    minutes: number,
  ) => CSSProperties;
  /**
   * Lays spans out as a time grid: at their start.
   */
  placeSpans: <T extends Span>(
    items: readonly T[],
    minimumMinutes: number,
  ) => SpanLayout<T>;
}
