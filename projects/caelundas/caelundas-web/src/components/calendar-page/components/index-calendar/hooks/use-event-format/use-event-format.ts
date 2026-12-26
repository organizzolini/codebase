import { useCallback } from "react";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";

import {
  COUNT_FORMAT,
  DURATION_UNITS,
  MINUTES_PER_YEAR,
  NAMED_DURATIONS,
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
  const { formatEventStamp, formatEventTime, readYear } = useEventStamps();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Names a duration from centuries to minutes, skipping zeros; "Instant" for none.
   */
  const formatDuration = useCallback((minutes: number): string => {
    const named = NAMED_DURATIONS.get(minutes);

    if (named !== undefined) {
      return named;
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
   * Spells out an event's attribute paths and duration, for screen readers.
   */
  const describeEvent = useCallback(
    (event: CalendarEventRecord): string => {
      const attributePaths = event.attributes
        .map((attribute) => attribute.names.join(NAME_SEPARATOR))
        .join("; ");

      return `${attributePaths}. ${formatDuration(event.durationMinutes)}`;
    },
    [formatDuration],
  );

  /**
   * Writes a day's heading in a zone, such as "Wed 25".
   */
  const formatDayHeading = useCallback(
    (day: Date, timeZone: string): string => {
      const weekday = day.toLocaleDateString("en-US", {
        timeZone,
        weekday: "short",
      });
      const date = day.toLocaleDateString("en-US", {
        day: "numeric",
        timeZone,
      });

      return `${weekday} ${date}`;
    },
    [],
  );

  /**
   * Writes an event's time range; an instant gets its time alone.
   */
  const formatEventRange = useCallback(
    (event: Readonly<{ end: Date; start: Date }>, timeZone: string): string => {
      const start = formatEventTime(event.start, timeZone);

      return event.end.getTime() === event.start.getTime()
        ? start
        : `${start} – ${formatEventTime(event.end, timeZone)}`;
    },
    [formatEventTime],
  );

  /**
   * Writes an event's start and end, with years when it crosses one.
   */
  const formatEventSpan = useCallback(
    (start: Date, end: Date, timeZone: string): string => {
      const withYear =
        end.getTime() - start.getTime() >= MINUTES_PER_YEAR * 60_000 ||
        readYear(start, timeZone) !== readYear(end, timeZone);

      return `${formatEventStamp(start, timeZone, withYear)} – ${formatEventStamp(end, timeZone, withYear)}`;
    },
    [formatEventStamp, readYear],
  );

  /**
   * Writes an event's day and time, or span and duration, per zone.
   */
  const formatEventWhen = useCallback(
    (event: CalendarEventRecord): string => {
      if (event.durationMinutes === 0) {
        return formatEventStamp(event.start, event.timezone);
      }

      return `${formatEventSpan(event.start, event.end, event.timezone)} · ${formatDuration(event.durationMinutes)}`;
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
