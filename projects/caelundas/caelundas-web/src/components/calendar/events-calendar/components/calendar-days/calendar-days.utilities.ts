import { DEFAULT_TIMELINE_SCALE } from "../../../../../hooks/use-layout-params/layout-names.constants";

import {
  BUFFER_DAYS,
  DATE_FORMATS,
  DAY_MILLISECONDS,
  MAXIMUM_RANGE_DAYS,
  MONTH_LEADING_DAYS,
  MONTH_TRAILING_DAYS,
  OFFSET_FORMATS,
  WEEK_DAYS,
} from "./calendar-days.constants";

import type {
  LayoutName,
  TimelineScale,
} from "../../../../../hooks/use-layout-params/layout-names.types";
import type { DateSpan } from "../calendar-loader/calendar-records.types";
import type { LayoutDays, LayoutDaysOptions } from "./calendar-days.types";

/**
 * The calendar day a number of days after a `YYYY-MM-DD` one, or before it
 * for a negative number.
 */
export function addCalendarDays(day: string, count: number): string {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, date + count))
    .toISOString()
    .slice(0, "YYYY-MM-DD".length);
}

/**
 * Writes the zone's calendar day for an instant as `YYYY-MM-DD`, the search
 * parameter's form.
 */
export function formatCalendarDate(date: Date, timeZone: string): string {
  let format = DATE_FORMATS.get(timeZone);

  if (format === undefined) {
    // Canadian English writes dates in ISO order.
    format = new Intl.DateTimeFormat("en-CA", { timeZone });
    DATE_FORMATS.set(timeZone, format);
  }

  return format.format(date);
}

/**
 * The layout's days as UTC midnights, and the period read around them. With no
 * layout, both width defaults are covered.
 */
export function getLayoutDays(
  layout: LayoutName | undefined,
  anchor: Date,
  options: LayoutDaysOptions = {},
): LayoutDays {
  if (layout === undefined) {
    const month = getLayoutDays("month", anchor);
    const table = getLayoutDays("table", anchor, options);

    return {
      read: joinSpans(month.read, table.read),
      visible: joinSpans(month.visible, table.visible),
    };
  }

  const visible =
    layout === "timeline"
      ? getTimelineDays(options.scale ?? DEFAULT_TIMELINE_SCALE, anchor)
      : getVisibleDays(layout, anchor, options.lastDay);

  return {
    read: {
      end: shiftDays(visible.end, BUFFER_DAYS),
      start: shiftDays(visible.start, -BUFFER_DAYS),
    },
    visible,
  };
}

/**
 * The first and last day, as `YYYY-MM-DD`, a range layout shows.
 */
export function getRangeDates(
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
 * The days a range layout shows: the anchor through the last day, up to a
 * year, else the anchor's month.
 */
export function getRangeDays(anchor: Date, lastDay?: string): DateSpan {
  const year = anchor.getUTCFullYear();
  const month = anchor.getUTCMonth();
  const day = new Date(Date.UTC(year, month, anchor.getUTCDate()));
  // A last day is midnight UTC, standing for the calendar day like the others.
  const last =
    lastDay === undefined ? undefined : new Date(`${lastDay}T00:00:00Z`);

  if (last === undefined || last < day) {
    return {
      end: new Date(Date.UTC(year, month + 1, 1)),
      start: new Date(Date.UTC(year, month, 1)),
    };
  }

  return {
    end: new Date(
      Math.min(
        last.getTime() + DAY_MILLISECONDS,
        day.getTime() + MAXIMUM_RANGE_DAYS * DAY_MILLISECONDS,
      ),
    ),
    start: day,
  };
}

/**
 * The instant a `YYYY-MM-DD` day begins in a zone, which is its own midnight and not UTC's.
 */
export function getZonedMidnight(day: string, timeZone: string): Date {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  const wall = Date.UTC(year, month - 1, date);
  // The offset is read at the guess, then again at the instant it gives, which settles a day whose offset changes.
  const guess = wall - getZoneOffset(wall, timeZone);

  return new Date(wall - getZoneOffset(guess, timeZone));
}

/**
 * Whether a day, as `YYYY-MM-DD`, is among those a layout shows around the day
 * it opens on.
 */
export function isDayShown(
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
export function isWholeMonth(first: string, last: string): boolean {
  const [year = 0, month = 1, date = 1] = first.split("-").map(Number);

  return (
    date === 1 &&
    last === new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10)
  );
}

/**
 * Reads a `YYYY-MM-DD` search parameter as the day the calendar shows,
 * defaulting to today's date where the page is open.
 */
export function parseCalendarDate(date: string | undefined, today: Date): Date {
  if (date === undefined) {
    return anchorDay(today.getFullYear(), today.getMonth(), today.getDate());
  }

  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);

  return anchorDay(year, month - 1, day);
}

/**
 * The span a step lands on: the next or previous month, else the same
 * number of days on or back.
 */
export function shiftDayRange(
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
export function toTodayRange(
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

/**
 * Anchors a calendar day at noon UTC, which falls on that same day in every
 * zone from UTC-11 to UTC+11.
 */
function anchorDay(year: number, monthIndex: number, day: number): Date {
  return new Date(Date.UTC(year, monthIndex, day, 12));
}

/**
 * The timeline's axis days at a scale, from Sunday for weeks and in whole
 * weeks for quarters.
 */
function getTimelineDays(scale: TimelineScale, anchor: Date): DateSpan {
  const year = anchor.getUTCFullYear();
  const month = anchor.getUTCMonth();
  const day = new Date(Date.UTC(year, month, anchor.getUTCDate()));

  if (scale === "day") {
    return { end: shiftDays(day, 1), start: day };
  }

  if (scale === "week") {
    const sunday = shiftDays(day, -day.getUTCDay());

    return { end: shiftDays(sunday, WEEK_DAYS), start: sunday };
  }

  if (scale === "month") {
    return {
      end: new Date(Date.UTC(year, month + 1, 1)),
      start: new Date(Date.UTC(year, month, 1)),
    };
  }

  if (scale === "quarter") {
    const first = new Date(Date.UTC(year, month - (month % 3), 1));
    const next = new Date(Date.UTC(year, month - (month % 3) + 3, 1));

    return {
      end: shiftDays(next, (WEEK_DAYS - next.getUTCDay()) % WEEK_DAYS),
      start: shiftDays(first, -first.getUTCDay()),
    };
  }

  return {
    end: new Date(Date.UTC(year + 1, 0, 1)),
    start: new Date(Date.UTC(year, 0, 1)),
  };
}

/**
 * The days a layout shows, from UTC midnight to UTC midnight.
 */
function getVisibleDays(
  layout: Exclude<LayoutName, "timeline">,
  anchor: Date,
  lastDay: string | undefined,
): DateSpan {
  const day = new Date(
    Date.UTC(
      anchor.getUTCFullYear(),
      anchor.getUTCMonth(),
      anchor.getUTCDate(),
    ),
  );

  if (layout === "month") {
    const first = new Date(
      Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), 1),
    );
    const next = new Date(
      Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 1),
    );

    return {
      end: shiftDays(next, MONTH_TRAILING_DAYS),
      start: shiftDays(first, -MONTH_LEADING_DAYS),
    };
  }

  if (layout === "week") {
    // Weeks start on Sunday, as the calendar draws them.
    const sunday = shiftDays(day, -day.getUTCDay());

    return { end: shiftDays(sunday, WEEK_DAYS), start: sunday };
  }

  if (layout === "day") {
    return { end: shiftDays(day, 1), start: day };
  }

  return getRangeDays(anchor, lastDay);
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
 * The smallest period holding two.
 */
function joinSpans(left: DateSpan, right: DateSpan): DateSpan {
  return {
    end: new Date(Math.max(left.end.getTime(), right.end.getTime())),
    start: new Date(Math.min(left.start.getTime(), right.start.getTime())),
  };
}

/**
 * An instant a number of whole days later, or earlier for a negative one.
 */
function shiftDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MILLISECONDS);
}
