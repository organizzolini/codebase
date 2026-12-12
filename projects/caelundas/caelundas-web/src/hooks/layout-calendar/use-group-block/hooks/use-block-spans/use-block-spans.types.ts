import type {
  GroupSpan,
  PlacedSpan,
  Span,
} from "../../../../../components/event-groups/event-group-calendar/event-group-calendar.types";
import type { CalendarEventGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What block spans gives.
 */
export interface UseBlockSpansResult {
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
}
