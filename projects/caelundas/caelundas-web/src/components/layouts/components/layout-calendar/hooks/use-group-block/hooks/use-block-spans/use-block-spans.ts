import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";
import { LANE_GAP } from "../../../../components/event-group-calendar/event-group-calendar.constants";

import type { EventGroupNode } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  GroupSpan,
  PlacedSpan,
  Span,
} from "../../../../components/event-group-calendar/event-group-calendar.types";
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
   * Each subgroup's span, from its earliest start to latest end.
   */
  const getSpansOf = useCallback(
    (groups: readonly EventGroupNode[]): GroupSpan[] => {
      const spans: GroupSpan[] = [];

      for (const group of groups) {
        let start = Number.POSITIVE_INFINITY;
        let end = Number.NEGATIVE_INFINITY;

        for (const event of group.events) {
          start = Math.min(start, (event.start ?? OPEN_START).getTime());
          end = Math.max(end, (event.end ?? OPEN_END).getTime());
        }

        spans.push({ end: new Date(end), group, start: new Date(start) });
      }

      return spans;
    },
    [],
  );

  /**
   * Positions a span in its block: start, minutes and gapped lane.
   */
  const getSpanStyle = useCallback(
    <T extends Span>(
      placed: Readonly<PlacedSpan<T>>,
      minutes: number,
    ): CSSProperties => {
      return {
        height: `${String((placed.height / minutes) * 100)}%`,
        left: `calc((100% + ${LANE_GAP}) * ${String(placed.lane / placed.lanes)})`,
        top: `${String((placed.top / minutes) * 100)}%`,
        width: `calc((100% + ${LANE_GAP}) / ${String(placed.lanes)} - ${LANE_GAP})`,
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getSpansOf, getSpanStyle };
}
