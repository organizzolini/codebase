import {
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  UNIT_FORMATS,
} from "./calendar-format.constants";

import type { DurationUnit } from "./calendar-format.types";

// 🌎 Public Functions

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

/** Writes one moment's day and time in a zone, with the year on request. */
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

// 🔏 Private Functions
