import { useMemo } from "react";

import { MINUTES_PER_YEAR } from "../../../components/calendar-display/events-calendar/components/calendar-format/calendar-format.constants";
import { useEventStamp } from "../use-event-stamp/use-event-stamp";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseEventFormatResult } from "./use-event-format.types";

// 🧩 Hook

/**
 * Writes an event's time, duration and tags as text.
 */
export function useEventFormat(): UseEventFormatResult {
  // 🪝 Hooks
  const { formatDuration, formatEventStamp } = useEventStamp();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const describeEvent = (event: CalendarEventRecord): string => {
      const tagPaths = event.tags.map((tag) => tag.path).join("; ");

      return `${tagPaths}. ${formatDuration(event.durationMinutes)}`;
    };
    /**
     * Writes a day's heading in a zone, such as "Wed 25".
     */
    const formatDayHeading = (day: Date, timeZone: string): string => {
      const weekday = day.toLocaleDateString("en-US", {
        timeZone,
        weekday: "short",
      });
      const date = day.toLocaleDateString("en-US", {
        day: "numeric",
        timeZone,
      });

      return `${weekday} ${date}`;
    };
    const formatEventTime = (date: Date, timeZone: string): string => {
      return date
        .toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          timeZone,
        })
        .replaceAll(" ", " ");
    };
    const formatEventRange = (
      event: Readonly<{ end: Date; start: Date }>,
      timeZone: string,
    ): string => {
      const start = formatEventTime(event.start, timeZone);

      return event.end.getTime() === event.start.getTime()
        ? start
        : `${start} – ${formatEventTime(event.end, timeZone)}`;
    };
    /**
     * Reads the calendar year of an instant in a zone.
     */
    const readYear = (date: Date, timeZone: string): string => {
      return date.toLocaleDateString("en-US", { timeZone, year: "numeric" });
    };
    const formatEventSpan = (
      start: Date,
      end: Date,
      timeZone: string,
    ): string => {
      const withYear =
        end.getTime() - start.getTime() >= MINUTES_PER_YEAR * 60_000 ||
        readYear(start, timeZone) !== readYear(end, timeZone);

      return `${formatEventStamp(start, timeZone, withYear)} – ${formatEventStamp(end, timeZone, withYear)}`;
    };
    const formatEventWhen = (event: CalendarEventRecord): string => {
      if (event.durationMinutes === 0) {
        return formatEventStamp(event.start, event.timezone);
      }

      return `${formatEventSpan(event.start, event.end, event.timezone)} · ${formatDuration(event.durationMinutes)}`;
    };

    return {
      describeEvent,
      formatDayHeading,
      formatEventRange,
      formatEventSpan,
      formatEventTime,
      formatEventWhen,
    };
  }, [formatDuration, formatEventStamp]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
