import { useCallback } from "react";

import {
  COUNT_FORMAT,
  DURATION_UNITS,
  MINUTES_PER_YEAR,
} from "../../../components/querying/query-bar/components/query-data/components/data-format/calendar-format.constants";

import { useEventStamps } from "./hooks/use-event-stamps/use-event-stamps";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseCalendarFormatResult } from "./use-calendar-format.types";

// 🧩 Hook

/**
 * Gives the calendar format functions.
 */
export function useCalendarFormat(): UseCalendarFormatResult {
  // 🪝 Hooks
  const { formatEventStamp, formatEventTime, readYear } = useEventStamps();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Names a duration in centuries down to minutes, skipping zero units; "Instant" for no duration.
   */
  const formatDuration = useCallback((minutes: number): string => {
    if (minutes === 0) {
      return "Instant";
    }

    const parts: string[] = [];
    let left = minutes;

    for (const { minutes: size, unit } of DURATION_UNITS) {
      const count = Math.floor(left / size);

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
   * Spells out an event's tag paths and its duration, for the screen readers
   * an event's short label leaves them out for.
   */
  const describeEvent = useCallback(
    (event: CalendarEventRecord): string => {
      const tagPaths = event.tags.map((tag) => tag.path).join("; ");

      return `${tagPaths}. ${formatDuration(event.durationMinutes)}`;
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
   * Writes the times an event runs between, such as "10:20 AM – 11:05 AM"; an instant is its time alone.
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
   * Writes an event's start and end in a zone, adding years when it crosses one.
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
   * Writes when an event is in its own zone: an instant's day and time, or its span and duration.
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
