import {
  DATE_FORMATS,
  DAY_MILLISECONDS,
  MAXIMUM_RANGE_DAYS,
  OFFSET_FORMATS,
} from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.constants";
import {
  addCalendarDays,
  getLayoutDays,
} from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { LayoutDaysOptions } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.types";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";
import type { UseCalendarDaysResult } from "./use-calendar-days.types";

// 🧩 Hook

/**
 * Gives the calendar days functions.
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
    isDayShown,
    isWholeMonth,
    shiftDayRange,
    toTodayRange,
  };
}

// 🔏 Private Functions

/**
 * Writes the zone's calendar day for an instant as `YYYY-MM-DD`, the search
 * parameter's form.
 */
function formatCalendarDate(date: Date, timeZone: string): string {
  let format = DATE_FORMATS.get(timeZone);

  if (format === undefined) {
    // Canadian English writes dates in ISO order.
    format = new Intl.DateTimeFormat("en-CA", { timeZone });
    DATE_FORMATS.set(timeZone, format);
  }

  return format.format(date);
}

/**
 * The first and last day, as `YYYY-MM-DD`, a range layout shows.
 */
function getRangeDates(
  anchor: Date,
  lastDay?: string,
): { first: string; last: string } {
  const year = anchor.getUTCFullYear();
  const month = anchor.getUTCMonth();
  const day = new Date(Date.UTC(year, month, anchor.getUTCDate()));
  // A last day is midnight UTC, standing for the calendar day like the others.
  const last =
    lastDay === undefined ? undefined : new Date(`${lastDay}T00:00:00Z`);

  if (last === undefined || last < day) {
    return {
      first: new Date(Date.UTC(year, month, 1))
        .toISOString()
        .slice(0, "YYYY-MM-DD".length),
      last: new Date(Date.UTC(year, month + 1, 0))
        .toISOString()
        .slice(0, "YYYY-MM-DD".length),
    };
  }

  return {
    first: day.toISOString().slice(0, "YYYY-MM-DD".length),
    last: new Date(
      Math.min(
        last.getTime(),
        day.getTime() + (MAXIMUM_RANGE_DAYS - 1) * DAY_MILLISECONDS,
      ),
    )
      .toISOString()
      .slice(0, "YYYY-MM-DD".length),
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
 * Whether a day, as `YYYY-MM-DD`, is among those a layout shows around the day
 * it opens on.
 */
function isDayShown(
  day: string,
  shown: Readonly<{
    anchor: Date;
    layout: LayoutName;
    options?: LayoutDaysOptions;
  }>,
): boolean {
  const { visible } = getLayoutDays(shown.layout, shown.anchor, shown.options);

  // The days are UTC midnights standing for calendar days, so their ISO dates
  // are the days the layout shows.
  return (
    day >= visible.start.toISOString().slice(0, 10) &&
    day <= new Date(visible.end.getTime() - 1).toISOString().slice(0, 10)
  );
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

/**
 * The span a step lands on: the next or previous month, else the same
 * number of days on or back.
 */
function shiftDayRange(
  range: Readonly<{ first: string; last: string }>,
  direction: -1 | 1,
): { first: string; last: string } {
  const { first, last } = range;

  if (isWholeMonth(first, last)) {
    const [year = 0, month = 1] = first.split("-").map(Number);
    const start = new Date(Date.UTC(year, month - 1 + direction, 1));

    return {
      first: start.toISOString().slice(0, 10),
      last: new Date(
        Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
      )
        .toISOString()
        .slice(0, 10),
    };
  }

  const count =
    Math.round((Date.parse(last) - Date.parse(first)) / DAY_MILLISECONDS) + 1;

  return {
    first: addCalendarDays(first, direction * count),
    last: addCalendarDays(last, direction * count),
  };
}

/**
 * The span that holds today: the month of it for a whole month, else the same
 * number of days from today.
 */
function toTodayRange(
  range: Readonly<{ first: string; last: string }>,
  today: string,
): { first: string; last: string } {
  if (isWholeMonth(range.first, range.last)) {
    const [year = 0, month = 1] = today.split("-").map(Number);

    return {
      first: `${String(year)}-${String(month).padStart(2, "0")}-01`,
      last: new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10),
    };
  }

  const count = Math.round(
    (Date.parse(range.last) - Date.parse(range.first)) / DAY_MILLISECONDS,
  );

  return { first: today, last: addCalendarDays(today, count) };
}
