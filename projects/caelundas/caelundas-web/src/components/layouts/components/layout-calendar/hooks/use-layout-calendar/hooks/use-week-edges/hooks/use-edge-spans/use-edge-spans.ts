import { useCallback } from "react";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { UseCalendarDaysResult } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.types";
import type { UseEdgeSpansResult } from "./use-edge-spans.types";

// 🧩 Hook

/**
 * Gives the spans of an event's first and last days, split at the zone's midnights.
 */
export function useEdgeSpans(
  getZonedMidnight: UseCalendarDaysResult["getZonedMidnight"],
): UseEdgeSpansResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * An event's last-day span: that day's own midnight to its real end.
   */
  const getEndEdge = useCallback(
    (
      event: CalendarEventRecord,
      timeZone: string,
      lastDay: string,
    ): { end: Date; side: "end"; start: Date } => {
      return {
        end: event.end,
        side: "end",
        start: getZonedMidnight(lastDay, timeZone),
      };
    },
    [getZonedMidnight],
  );

  /**
   * An event's first-day span: its real start to the zone's next midnight.
   */
  const getStartEdge = useCallback(
    (
      event: CalendarEventRecord,
      timeZone: string,
      nextDay: string,
    ): { end: Date; side: "start"; start: Date } => {
      return {
        end: getZonedMidnight(nextDay, timeZone),
        side: "start",
        start: event.start,
      };
    },
    [getZonedMidnight],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getEndEdge, getStartEdge };
}
