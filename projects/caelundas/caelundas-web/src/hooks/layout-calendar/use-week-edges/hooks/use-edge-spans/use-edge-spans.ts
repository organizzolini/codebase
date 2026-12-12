import { useCallback } from "react";

import {
  DAY_MILLISECONDS,
  SECOND_FORMATS,
  SECOND_MILLISECONDS,
  SECONDS_PER_PART,
} from "../../../../../components/layouts/layout-calendar/components/calendar-edges/calendar-edges.constants";

import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseEdgeSpansResult } from "./use-edge-spans.types";

// 🧩 Hook

/**
 * Gives edge spans functions.
 */
export function useEdgeSpans(): UseEdgeSpansResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The span of a long event's last day: from midnight to its real end.
   */
  const getEndEdge = useCallback(
    (
      event: CalendarEventRecord,
      into: number,
    ): { end: Date; side: "end"; start: Date } => {
      return {
        end: event.end,
        side: "end",
        start: new Date(event.end.getTime() - into),
      };
    },
    [],
  );

  /**
   * The milliseconds from the zone's midnight to an instant.
   */
  const getMillisecondOfDay = useCallback(
    (date: Date, timeZone: string): number => {
      let format = SECOND_FORMATS.get(timeZone);

      if (format === undefined) {
        format = new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          hourCycle: "h23",
          minute: "numeric",
          second: "numeric",
          timeZone,
        });
        SECOND_FORMATS.set(timeZone, format);
      }

      let seconds = 0;

      for (const part of format.formatToParts(date)) {
        const weight = SECONDS_PER_PART.get(part.type);

        // A literal such as ":" is no number, and would make the whole sum one.
        seconds += weight === undefined ? 0 : Number(part.value) * weight;
      }

      return (
        seconds * SECOND_MILLISECONDS +
        (((date.getTime() % SECOND_MILLISECONDS) + SECOND_MILLISECONDS) %
          SECOND_MILLISECONDS)
      );
    },
    [],
  );

  /**
   * The span of a long event's first day: from its real start to midnight.
   */
  const getStartEdge = useCallback(
    (
      event: CalendarEventRecord,
      into: number,
    ): { end: Date; side: "start"; start: Date } => {
      return {
        end: new Date(event.start.getTime() + DAY_MILLISECONDS - into),
        side: "start",
        start: event.start,
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getEndEdge, getMillisecondOfDay, getStartEdge };
}
