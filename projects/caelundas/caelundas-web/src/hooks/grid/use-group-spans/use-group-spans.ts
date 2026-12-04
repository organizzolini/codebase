import { useMemo } from "react";

import {
  BLOCK_MAXIMUM_MINUTES,
  CARD_MINIMUM_MINUTES,
  HEADER_MINUTES,
} from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.constants";

import { useSpanLayout } from "./hooks/use-span-layout/use-span-layout";

import type {
  GroupSpan,
  PlacedSpan,
  Span,
} from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.types";
import type { CalendarEventGroup } from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { UseGroupSpansResult } from "./use-group-spans.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Sizes and styles the spans of a group block.
 */
export function useGroupSpans(): UseGroupSpansResult {
  // 🪝 Hooks
  const { placeSpans } = useSpanLayout();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getOpenBlockMinutes = (
      members: readonly Span[],
      extraHeaders = 0,
    ): number => {
      const { minutes } = placeSpans(members, CARD_MINIMUM_MINUTES);

      return Math.min(
        HEADER_MINUTES * (1 + extraHeaders) + minutes,
        BLOCK_MAXIMUM_MINUTES,
      );
    };
    const getSpansOf = (groups: readonly CalendarEventGroup[]): GroupSpan[] => {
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
    };
    const getSpanStyle = <T extends Span>(
      placed: Readonly<PlacedSpan<T>>,
      minutes: number,
    ): CSSProperties => {
      return {
        height: `${String((placed.height / minutes) * 100)}%`,
        left: `${String((placed.lane / placed.lanes) * 100)}%`,
        top: `${String((placed.top / minutes) * 100)}%`,
        width: `${String(100 / placed.lanes)}%`,
      };
    };

    return { getOpenBlockMinutes, getSpansOf, getSpanStyle, placeSpans };
  }, [placeSpans]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
