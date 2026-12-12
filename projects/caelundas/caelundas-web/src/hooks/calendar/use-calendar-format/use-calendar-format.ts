import {
  COUNT_FORMAT,
  DURATION_UNITS,
  MINUTES_PER_YEAR,
} from "../../../components/querying/query-bar/components/query-data/components/data-format/calendar-format.constants";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseCalendarFormatResult } from "./use-calendar-format.types";

// 🧩 Hook

/**
 * Gives the calendar format functions.
 */
export function useCalendarFormat(): UseCalendarFormatResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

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

// 🔏 Private Functions

/**
 * Spells out an event's tag paths and its duration, for the screen readers
 * an event's short label leaves them out for.
 */
function describeEvent(event: CalendarEventRecord): string {
  const tagPaths = event.tags.map((tag) => tag.path).join("; ");

  return `${tagPaths}. ${formatDuration(event.durationMinutes)}`;
}

/**
 * Writes a day's heading in a zone, such as "Wed 25".
 */
function formatDayHeading(day: Date, timeZone: string): string {
  const weekday = day.toLocaleDateString("en-US", {
    timeZone,
    weekday: "short",
  });
  const date = day.toLocaleDateString("en-US", { day: "numeric", timeZone });

  return `${weekday} ${date}`;
}

/**
 * Names a duration in centuries down to minutes, skipping zero units; "Instant" for no duration.
 */
function formatDuration(minutes: number): string {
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
}

/**
 * Writes the times an event runs between, such as "10:20 AM – 11:05 AM"; an instant is its time alone.
 */
function formatEventRange(
  event: Readonly<{ end: Date; start: Date }>,
  timeZone: string,
): string {
  const start = formatEventTime(event.start, timeZone);

  return event.end.getTime() === event.start.getTime()
    ? start
    : `${start} – ${formatEventTime(event.end, timeZone)}`;
}

/**
 * Writes an event's start and end in a zone, adding years when it crosses one.
 */
function formatEventSpan(start: Date, end: Date, timeZone: string): string {
  const withYear =
    end.getTime() - start.getTime() >= MINUTES_PER_YEAR * 60_000 ||
    readYear(start, timeZone) !== readYear(end, timeZone);

  return `${formatEventStamp(start, timeZone, withYear)} – ${formatEventStamp(end, timeZone, withYear)}`;
}

/** Writes one moment's day and time in a zone, with the year on request. */
function formatEventStamp(
  date: Date,
  timeZone: string,
  withYear = false,
): string {
  return date
    .toLocaleString("en-US", {
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      month: "short",
      timeZone,
      ...(withYear && { year: "numeric" }),
    })
    .replaceAll(" ", " ");
}

/**
 * Writes the time of day an instant falls on in a zone, such as "10:20 AM"; plain space, not narrow.
 */
function formatEventTime(date: Date, timeZone: string): string {
  return date
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone,
    })
    .replaceAll(" ", " ");
}

/**
 * Writes when an event is in its own zone: an instant's day and time, or its span and duration.
 */
function formatEventWhen(event: CalendarEventRecord): string {
  if (event.durationMinutes === 0) {
    return formatEventStamp(event.start, event.timezone);
  }

  return `${formatEventSpan(event.start, event.end, event.timezone)} · ${formatDuration(event.durationMinutes)}`;
}

/**
 * Reads the calendar year of an instant in a zone.
 */
function readYear(date: Date, timeZone: string): string {
  return date.toLocaleDateString("en-US", { timeZone, year: "numeric" });
}
