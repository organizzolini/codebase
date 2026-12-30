import { useCallback } from "react";

import { readDates, toRelativeRange } from "@codebase/presentation";

import { CALENDAR_PERIODS } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/use-layout.constants";
import { DEFAULT_TIMELINE_SCALE } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import { isDatabaseLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { MAXIMUM_DAYS } from "../../../../../query-bar/query-string.constants";

import { OFFSET_FORMATS, WEEK_DAYS } from "./calendar-days.constants";
import {
  addCalendarDays,
  fitScale,
  formatCalendarDate,
  framedDay,
  getTimelineDays,
  getVisibleDays,
  toDays,
} from "./calendar-days.utilities";

import type { DateSpan } from "../../../../../calendar-frame/events-api.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { UseCalendarDaysResult } from "./use-calendar-days.types";
import type { LinkDays, QueryFilterRule } from "@codebase/presentation";

// 🧩 Hook

/**
 * Writes zoned midnights, tells a whole month, and frames the dates a layout shows.
 */
export function useCalendarDays(): UseCalendarDaysResult {
  // 🪝 Hooks

  // 🏗 Setup
  // How many milliseconds the zone's clock is ahead of UTC at an instant.
  const getZoneOffset = useCallback((at: number, timeZone: string): number => {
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
  }, []);
  // The instant a `YYYY-MM-DD` day begins in a zone, which is its own midnight and not UTC's.
  const getZonedMidnight = useCallback(
    (day: string, timeZone: string): Date => {
      const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
      const wall = Date.UTC(year, month - 1, date);
      // The offset is read at the guess, then again at the instant it gives, which settles a day whose offset changes.
      const guess = wall - getZoneOffset(wall, timeZone);

      return new Date(wall - getZoneOffset(guess, timeZone));
    },
    [getZoneOffset],
  );
  // Whether a span of days, as `YYYY-MM-DD`, is one whole calendar month.
  const isWholeMonth = useCallback((first: string, last: string): boolean => {
    const [year = 0, month = 1, date = 1] = first.split("-").map(Number);

    return (
      date === 1 &&
      last === new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10)
    );
  }, []);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatCalendarDate,
    getZonedMidnight,
    isWholeMonth,
    periodDates,
    readTimelineScale,
    snapDates,
    snapLinkDays,
  };
}

// 🔏 Private Functions

/**
 * The weeks a month's grid draws, from UTC midnight to UTC midnight.
 */
function getGridDays(anchor: Date): DateSpan {
  const year = anchor.getUTCFullYear();
  const month = anchor.getUTCMonth();
  const first = new Date(Date.UTC(year, month, 1));
  const last = new Date(Date.UTC(year, month + 1, 0));

  return {
    end: new Date(Date.UTC(year, month + 1, WEEK_DAYS - last.getUTCDay())),
    start: new Date(Date.UTC(year, month, 1 - first.getUTCDay())),
  };
}

/**
 * The days a layout shows by default around a day: its period, else the month.
 */
function periodDates(
  layout: LayoutName,
  day: string,
  scale: TimelineScale = "month",
): readonly [string, string] {
  if (layout === "calendar-day") return [day, day];

  // The day is given, so this reads it as `parseCalendarDate` does, at noon UTC.
  const anchor = new Date(`${day}T12:00:00Z`);

  const span =
    layout === "calendar-month"
      ? getGridDays(anchor)
      : layout === "calendar-week" || layout === "calendar-year"
        ? getVisibleDays(layout, anchor)
        : getTimelineDays(layout === "timeline" ? scale : "month", anchor);

  return toDays(span);
}

/** The timeline's scale over the link's days. */
function readTimelineScale(
  filter: readonly QueryFilterRule[] | undefined,
): TimelineScale {
  const dates = readDates(filter);

  return dates === undefined ? DEFAULT_TIMELINE_SCALE : fitScale(dates);
}

/**
 * The dates a layout shows of a range: a calendar's period, else the range itself, the table's, Charts' and Totals' at most 366 days.
 */
function snapDates(
  layout: LayoutName,
  dates: readonly [string, string],
): readonly [string, string] {
  if (
    layout === "calendar-day" ||
    layout === "calendar-week" ||
    layout === "calendar-month" ||
    layout === "calendar-year"
  ) {
    return periodDates(layout, framedDay(dates));
  }

  const [first, last] = dates;
  const limit = addCalendarDays(first, MAXIMUM_DAYS - 1);

  return isDatabaseLayout(layout) && last > limit ? [first, limit] : dates;
}

/** A link's days as a layout draws them: a word kept where it draws that period. */
function snapLinkDays(layout: LayoutName, days: LinkDays): LinkDays {
  if (days.length === 2) return snapDates(layout, days);

  const [period] = days;
  const drawn = CALENDAR_PERIODS[layout];

  if (drawn === undefined || drawn === period) return days;

  const { from, to } = toRelativeRange(period, new Date());

  return snapDates(layout, [from, to]);
}
