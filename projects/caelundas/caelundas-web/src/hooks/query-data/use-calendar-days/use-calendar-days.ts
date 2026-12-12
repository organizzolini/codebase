import { OFFSET_FORMATS } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.constants";
import {
  formatCalendarDate,
  getRangeDays,
  shiftDays,
} from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { UseCalendarDaysResult } from "./use-calendar-days.types";

// 🧩 Hook

/**
 * Writes day ranges and zoned midnights, and tells a whole month.
 */
export function useCalendarDays(): UseCalendarDaysResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatCalendarDate,
    getRangeDates,
    getZonedMidnight,
    isWholeMonth,
  };
}

// 🔏 Private Functions

/**
 * The first and last day, as `YYYY-MM-DD`, a range layout shows.
 */
function getRangeDates(
  anchor: Date,
  lastDay?: string,
): { first: string; last: string } {
  const { end, start } = getRangeDays(anchor, lastDay);

  return {
    first: start.toISOString().slice(0, "YYYY-MM-DD".length),
    last: shiftDays(end, -1).toISOString().slice(0, "YYYY-MM-DD".length),
  };
}

/**
 * The instant a `YYYY-MM-DD` day begins in a zone, which is its own midnight and not UTC's.
 */
function getZonedMidnight(day: string, timeZone: string): Date {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  const wall = Date.UTC(year, month - 1, date);
  // The offset is read at the guess, then again at the instant it gives, which settles a day whose offset changes.
  const guess = wall - getZoneOffset(wall, timeZone);

  return new Date(wall - getZoneOffset(guess, timeZone));
}

/**
 * How many milliseconds the zone's clock is ahead of UTC at an instant.
 */
function getZoneOffset(at: number, timeZone: string): number {
  let format = OFFSET_FORMATS.get(timeZone);

  if (format === undefined) {
    // Swedish writes `YYYY-MM-DD HH:mm:ss`, which reads back as a UTC instant.
    format = new Intl.DateTimeFormat("sv-SE", {
      dateStyle: "short",
      timeStyle: "medium",
      timeZone,
    });
    OFFSET_FORMATS.set(timeZone, format);
  }

  const clock = Date.parse(`${format.format(at).replace(" ", "T")}Z`);

  return clock - Math.floor(at / 1000) * 1000;
}

/**
 * Whether a span of days, as `YYYY-MM-DD`, is one whole calendar month.
 */
function isWholeMonth(first: string, last: string): boolean {
  const [year = 0, month = 1, date = 1] = first.split("-").map(Number);

  return (
    date === 1 &&
    last === new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10)
  );
}
