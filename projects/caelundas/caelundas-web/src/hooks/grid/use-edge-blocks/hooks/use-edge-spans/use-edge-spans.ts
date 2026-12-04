import { useMemo } from "react";

import {
  DAY_MILLISECONDS,
  EDGE_ID_PREFIX,
  MINUTE_MILLISECONDS,
  SECOND_FORMATS,
  SECOND_MILLISECONDS,
  SECONDS_PER_PART,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-edges/calendar-edges.constants";

import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseEdgeSpansResult } from "./use-edge-spans.types";

// 🧩 Hook

/**
 * Builds the blocks of a long event's first and last days.
 */
export function useEdgeSpans(): UseEdgeSpansResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const createBlock = (
      event: CalendarEventRecord,
      edge: Readonly<{ end: Date; side: "end" | "start"; start: Date }>,
    ): CalendarEventRecord => {
      return {
        ...event,
        durationMinutes: Math.round(
          (edge.end.getTime() - edge.start.getTime()) / MINUTE_MILLISECONDS,
        ),
        end: edge.end,
        id: `${EDGE_ID_PREFIX}${edge.side}:${event.id}`,
        start: edge.start,
      };
    };
    const getEndEdge = (
      event: CalendarEventRecord,
      into: number,
    ): { end: Date; side: "end"; start: Date } => {
      return {
        end: event.end,
        side: "end",
        start: new Date(event.end.getTime() - into),
      };
    };
    /**
     * The milliseconds from the zone's midnight to an instant.
     */
    const getMillisecondOfDay = (date: Date, timeZone: string): number => {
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
    };
    const getStartEdge = (
      event: CalendarEventRecord,
      into: number,
    ): { end: Date; side: "start"; start: Date } => {
      return {
        end: new Date(event.start.getTime() + DAY_MILLISECONDS - into),
        side: "start",
        start: event.start,
      };
    };

    return { createBlock, getEndEdge, getMillisecondOfDay, getStartEdge };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
