import { useCallback } from "react";

import type {
  GroupSpan,
  PlacedSpan,
  Span,
} from "../../../../../components/event-groups/event-group-calendar/event-group-calendar.types";
import type { CalendarEventGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { UseBlockSpansResult } from "./use-block-spans.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Gives the spans of subgroups, and the style that places a span in its block.
 */
export function useBlockSpans(): UseBlockSpansResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The spans of subgroups: each from its earliest start to its latest end.
   */
  const getSpansOf = useCallback(
    (groups: readonly CalendarEventGroup[]): GroupSpan[] => {
      const spans: GroupSpan[] = [];

      for (const group of groups) {
        let start = Number.POSITIVE_INFINITY;
        let end = Number.NEGATIVE_INFINITY;

        for (const event of group.events) {
          start = Math.min(start, event.start.getTime());
          end = Math.max(end, event.end.getTime());
        }

        spans.push({ end: new Date(end), group, start: new Date(start) });
      }

      return spans;
    },
    [],
  );

  /**
   * Positions a placed span in its block by percent: down by its start, tall by its minutes, across by its lane.
   */
  const getSpanStyle = useCallback(
    <T extends Span>(
      placed: Readonly<PlacedSpan<T>>,
      minutes: number,
    ): CSSProperties => {
      return {
        height: `${String((placed.height / minutes) * 100)}%`,
        left: `${String((placed.lane / placed.lanes) * 100)}%`,
        top: `${String((placed.top / minutes) * 100)}%`,
        width: `${String(100 / placed.lanes)}%`,
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getSpansOf, getSpanStyle };
}
