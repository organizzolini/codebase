import {
  OPEN_END,
  OPEN_START,
} from "../../../../../calendar-frame/events-api.constants";
import { DAYS_PER_WEEK } from "../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";
import { DEFAULT_TIMELINE_SCALE } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";

import {
  BUFFER_DAYS,
  DATE_FORMATS,
  DAY_LENGTH,
  DAY_MILLISECONDS,
  MAXIMUM_RANGE_DAYS,
  MONTH_LEADING_DAYS,
  MONTH_TRAILING_DAYS,
  WEEK_DAYS,
} from "./calendar-days.constants";

import type {
  CalendarEventRecord,
  DateSpan,
} from "../../../../../calendar-frame/events-api.types";
import type { MonthGrid } from "../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.types";
import type {
  GridLayoutName,
  LayoutName,
  TimelineScale,
} from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { LayoutDays, LayoutDaysOptions } from "./calendar-days.types";

// 🌎 Public Functions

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

  const gridUnits: Partial<Record<LayoutName, GridLayoutName>> = {
    day: "day",
    month: "month",
    week: "week",
  };
  const gridUnit = gridUnits[layout];
  const visible =
    gridUnit === undefined
      ? layout === "timeline"
        ? getTimelineDays(options.scale ?? DEFAULT_TIMELINE_SCALE, anchor)
        : getRangeDays(
            anchor,
            options.lastDay,
            layout === "skyfield" ? Number.POSITIVE_INFINITY : undefined,
          )
      : getVisibleDays(gridUnit, anchor);

  return {
    read: {
      end: shiftDays(visible.end, BUFFER_DAYS),
      start: shiftDays(visible.start, -BUFFER_DAYS),
    },
    visible,
  };
}

/**
 * Sunday-to-Saturday weeks covering the month's first through last day.
 */
export function getMonthGrid(anchor: Date): MonthGrid {
  const year = anchor.getUTCFullYear();
  const month = anchor.getUTCMonth();
  const first = new Date(Date.UTC(year, month, 1));
  const last = new Date(Date.UTC(year, month + 1, 0));
  const firstDay = first.toISOString().slice(0, DAY_LENGTH);
  const lastDay = last.toISOString().slice(0, DAY_LENGTH);
  const weeks: string[][] = [];
  let sunday = addCalendarDays(firstDay, -first.getUTCDay());

  while (sunday <= lastDay) {
    const week: string[] = [];

    for (let offset = 0; offset < DAYS_PER_WEEK; offset += 1) {
      week.push(addCalendarDays(sunday, offset));
    }

    weeks.push(week);
    sunday = addCalendarDays(sunday, DAYS_PER_WEEK);
  }

  return { firstDay, lastDay, weeks };
}

/**
 * The days a range layout shows: the anchor through the last day, up to a
 * maximum span, else the anchor's month.
 */
export function getRangeDays(
  anchor: Date,
  lastDay?: string,
  maximumDays: number = MAXIMUM_RANGE_DAYS,
): DateSpan {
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
        day.getTime() + maximumDays * DAY_MILLISECONDS,
      ),
    ),
    start: day,
  };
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
 * An instant a number of whole days later, or earlier for a negative one.
 */
export function shiftDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MILLISECONDS);
}

/**
 * The first and last local day of a span of UTC midnights, which stand for calendar days.
 */
export function toDays(span: DateSpan): readonly [string, string] {
  return [
    span.start.toISOString().slice(0, DAY_LENGTH),
    new Date(span.end.getTime() - 1).toISOString().slice(0, DAY_LENGTH),
  ];
}

/**
 * The first and last local days an event covers in a zone: one ending at a midnight is last on the day before, and an open edge reaches the end of the data.
 */
export function toEventDays(
  event: Pick<CalendarEventRecord, "end" | "start">,
  timeZone: string,
): [string, string] {
  return [
    formatCalendarDate(event.start ?? OPEN_START, timeZone),
    formatCalendarDate(toLastInstant(event), timeZone),
  ];
}

/**
 * The last instant an event covers: one ending at a midnight stops short of it.
 */
export function toLastInstant(
  event: Pick<CalendarEventRecord, "end" | "start">,
): Date {
  const { end, start } = event;

  return new Date(
    Math.max((start ?? OPEN_START).getTime(), (end ?? OPEN_END).getTime() - 1),
  );
}

/**
 * The first and last day, as `YYYY-MM-DD`, a range layout shows.
 */
export function toRangeDates(
  anchor: Date,
  lastDay?: string,
  maximumDays?: number,
): { first: string; last: string } {
  const { end, start } = getRangeDays(anchor, lastDay, maximumDays);

  return {
    first: start.toISOString().slice(0, DAY_LENGTH),
    last: shiftDays(end, -1).toISOString().slice(0, DAY_LENGTH),
  };
}

/**
 * Anchors a calendar day at noon UTC, which falls on that same day in every
 * zone from UTC-11 to UTC+11.
 */
function anchorDay(year: number, monthIndex: number, day: number): Date {
  return new Date(Date.UTC(year, monthIndex, day, 12));
}

// 🔏 Private Functions

/**
 * The timeline's axis days at a scale, from Sunday for weeks.
 */
function getTimelineDays(scale: TimelineScale, anchor: Date): DateSpan {
  const year = anchor.getUTCFullYear();
  const month = anchor.getUTCMonth();
  const day = new Date(Date.UTC(year, month, anchor.getUTCDate()));

  if (scale === "day") {
    return { end: new Date(day.getTime() + DAY_MILLISECONDS), start: day };
  }

  if (scale === "week") {
    const sunday = new Date(
      day.getTime() + -day.getUTCDay() * DAY_MILLISECONDS,
    );

    return {
      end: new Date(sunday.getTime() + WEEK_DAYS * DAY_MILLISECONDS),
      start: sunday,
    };
  }

  if (scale === "month") {
    return {
      end: new Date(Date.UTC(year, month + 1, 1)),
      start: new Date(Date.UTC(year, month, 1)),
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
function getVisibleDays(layout: GridLayoutName, anchor: Date): DateSpan {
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
      end: new Date(next.getTime() + MONTH_TRAILING_DAYS * DAY_MILLISECONDS),
      start: new Date(first.getTime() + -MONTH_LEADING_DAYS * DAY_MILLISECONDS),
    };
  }

  if (layout === "week") {
    // Weeks start on Sunday, as the calendar draws them.
    const sunday = new Date(
      day.getTime() + -day.getUTCDay() * DAY_MILLISECONDS,
    );

    return {
      end: new Date(sunday.getTime() + WEEK_DAYS * DAY_MILLISECONDS),
      start: sunday,
    };
  }

  return { end: new Date(day.getTime() + DAY_MILLISECONDS), start: day };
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
