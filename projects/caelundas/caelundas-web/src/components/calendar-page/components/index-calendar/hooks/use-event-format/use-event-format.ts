import { useCallback } from "react";

import {
  NAME_SEPARATOR,
  OPEN_EDGE_LABEL,
} from "../../../../../calendar-frame/events-api.constants";

import {
  COUNT_FORMAT,
  DURATION_UNITS,
  MINUTES_PER_YEAR,
} from "./calendar-format.constants";
import { useEventStamps } from "./hooks/use-event-stamps/use-event-stamps";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { UseEventFormatResult } from "./use-event-format.types";

// 🧩 Hook

/**
 * Writes event times, ranges, spans and durations, day headings, and the full description screen readers get.
 */
export function useEventFormat(): UseEventFormatResult {
  // 🪝 Hooks
  const { formatDayHeading, formatEventStamp, formatEventTime, readYear } =
    useEventStamps();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Names a duration from centuries to minutes, skipping zeros; "Instant" for none, "Ongoing" for an open edge.
   */
  const formatDuration = useCallback((minutes: null | number): string => {
    if (minutes === null) {
      return OPEN_EDGE_LABEL;
    }

    if (minutes === 0) {
      return "Instant";
    }

    const parts: string[] = [];
    let left = minutes;

    for (const { maximum = Infinity, minutes: size, unit } of DURATION_UNITS) {
      const count = Math.min(Math.floor(left / size), maximum);

      left -= count * size;

      if (count > 0) {
        parts.push(
          `${COUNT_FORMAT.format(count)} ${unit}${count === 1 ? "" : "s"}`,
        );
      }
    }

    return parts.join(", ");
  }, []);

  /**
   * Spells out an event's tag paths and duration, for screen readers.
   */
  const describeEvent = useCallback(
    (event: CalendarEventRecord): string => {
      const tagPaths = event.tags
        .map((tag) => tag.names.join(NAME_SEPARATOR))
        .join("; ");

      return `${tagPaths}. ${formatDuration(event.durationMinutes)}`;
    },
    [formatDuration],
  );

  /**
   * Writes an event's time range; an instant gets its time alone.
   */
  const formatEventRange = useCallback(
    (
      event: Readonly<{ end: Date | null; start: Date | null }>,
      timeZone: string,
    ): string => {
      const start = formatEventTime(event.start, timeZone);

      return event.end?.getTime() === event.start?.getTime()
        ? start
        : `${start} – ${formatEventTime(event.end, timeZone)}`;
    },
    [formatEventTime],
  );

  /**
   * Writes an event's start and end, with years when it crosses one or an edge is open.
   */
  const formatEventSpan = useCallback(
    (start: Date | null, end: Date | null, timeZone: string): string => {
      if (start === null && end === null) {
        return OPEN_EDGE_LABEL;
      }

      const withYear =
        start === null ||
        end === null ||
        end.getTime() - start.getTime() >= MINUTES_PER_YEAR * 60_000 ||
        readYear(start, timeZone) !== readYear(end, timeZone);

      return `${formatEventStamp(start, timeZone, withYear)} – ${formatEventStamp(end, timeZone, withYear)}`;
    },
    [formatEventStamp, readYear],
  );

  /**
   * Writes an event's day and time, or span and duration, per zone; an open span has no duration.
   */
  const formatEventWhen = useCallback(
    (event: CalendarEventRecord): string => {
      if (event.durationMinutes === 0) {
        return formatEventStamp(event.start, event.timezone);
      }

      const span = formatEventSpan(event.start, event.end, event.timezone);

      return event.durationMinutes === null
        ? span
        : `${span} · ${formatDuration(event.durationMinutes)}`;
    },
    [formatDuration, formatEventSpan, formatEventStamp],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    describeEvent,
    formatDayHeading,
    formatDuration,
    formatEventRange,
    formatEventSpan,
    formatEventStamp,
    formatEventTime,
    formatEventWhen,
  };
}
