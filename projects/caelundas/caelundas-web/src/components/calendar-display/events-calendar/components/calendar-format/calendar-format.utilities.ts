import {
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  MINUTES_PER_YEAR,
  UNIT_FORMATS,
} from "./calendar-format.constants";

import type { CalendarEventRecord } from "../calendar-loader/calendar-records.types";
import type { DurationUnit } from "./calendar-format.types";

/**
 * Spells out an event's tag paths and its duration, for the screen readers
 * an event's short label leaves them out for.
 */
export function describeEvent(event: CalendarEventRecord): string {
  const tagPaths = event.tags.map((tag) => tag.path).join("; ");

  return `${tagPaths}. ${formatDuration(event.durationMinutes)}`;
}

/**
 * Writes a `YYYY-MM-DD` day in full, such as "Wednesday, March 4, 2026".
 */
export function formatCalendarDay(day: string): string {
  // Noon UTC of the day reads as that same day in UTC, whatever the zone.
  return new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
  });
}

/**
 * Writes a day's heading in a zone, such as "Wed 25".
 */
export function formatDayHeading(day: Date, timeZone: string): string {
  const weekday = day.toLocaleDateString("en-US", {
    timeZone,
    weekday: "short",
  });
  const date = day.toLocaleDateString("en-US", { day: "numeric", timeZone });

  return `${weekday} ${date}`;
}

/**
 * Names a duration in days, hours and minutes, skipping zero units; "Instant" for no duration.
 */
export function formatDuration(minutes: number): string {
  if (minutes === 0) {
    return "Instant";
  }

  const counts: [number, DurationUnit][] = [
    [Math.floor(minutes / MINUTES_PER_DAY), "day"],
    [Math.floor((minutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR), "hour"],
    [minutes % MINUTES_PER_HOUR, "minute"],
  ];

  return counts
    .filter(([count]) => count > 0)
    .map(([count, unit]) => UNIT_FORMATS[unit].format(count))
    .join(", ");
}

/**
 * Writes the times an event runs between, such as "10:20 AM – 11:05 AM"; an instant is its time alone.
 */
export function formatEventRange(
  event: Readonly<{ end: Date; start: Date }>,
  timeZone: string,
): string {
  const start = formatEventTime(event.start, timeZone);

  return event.end.getTime() === event.start.getTime()
    ? start
    : `${start} – ${formatEventTime(event.end, timeZone)}`;
}

/**
 * Writes the day and time an event begins and ends in a zone, such as
 * "Mar 4, 2:03 AM – Mar 5, 7:40 AM"; the years join in when it crosses one or lasts a year.
 */
export function formatEventSpan(
  start: Date,
  end: Date,
  timeZone: string,
): string {
  const withYear =
    end.getTime() - start.getTime() >= MINUTES_PER_YEAR * 60_000 ||
    readYear(start, timeZone) !== readYear(end, timeZone);

  return `${formatEventStamp(start, timeZone, withYear)} – ${formatEventStamp(end, timeZone, withYear)}`;
}

/**
 * Writes the day and time of one moment in a zone, such as "Mar 4, 2:03 AM"; "Mar 4, 2026, 2:03 AM" with the year.
 */
export function formatEventStamp(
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
export function formatEventTime(date: Date, timeZone: string): string {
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
export function formatEventWhen(event: CalendarEventRecord): string {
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
