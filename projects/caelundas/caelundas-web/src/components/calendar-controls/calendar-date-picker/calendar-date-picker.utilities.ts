import { DAY_MILLISECONDS } from "../../calendar-display/events-calendar/components/calendar-window/calendar-window.constants";
import {
  addCalendarDays,
  getViewWindows,
} from "../../calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import { MODE_MONTHS } from "./calendar-date-picker.constants";

import type {
  CalendarViewName,
  TimelineScale,
} from "../../calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type {
  DatePickerMode,
  DateRangeValue,
} from "./calendar-date-picker.types";

// 🌎 Public Functions

/**
 * The span of a mode that holds a day, moved a number of spans along.
 */
export function getPeriod(
  mode: DatePickerMode,
  day: string,
  offset = 0,
): DateRangeValue {
  if (mode === "day") {
    const shifted = addCalendarDays(day, offset);

    return { from: shifted, to: shifted };
  }

  if (mode === "week") {
    // Weeks start on Sunday, as the calendar draws them.
    const weekday = new Date(toUtc(day)).getUTCDay();
    const sunday = addCalendarDays(day, offset * 7 - weekday);

    return { from: sunday, to: addCalendarDays(sunday, 6) };
  }

  return getMonthSpan(day, MODE_MONTHS[mode], offset);
}

/**
 * The days a view shows now, which the picker opens on: the month view's own month, not its leading and trailing days.
 */
export function getPickerRange(
  view: CalendarViewName,
  anchor: Date,
  options: Readonly<{
    agendaDays?: number | undefined;
    scale?: TimelineScale | undefined;
  }>,
): DateRangeValue {
  const day = toDay(anchor.getTime());

  if (view === "month") {
    return getPeriod("month", day);
  }

  const { visible } = getViewWindows(view, anchor, options);

  return {
    from: toDay(visible.start.getTime()),
    to: toDay(visible.end.getTime() - DAY_MILLISECONDS),
  };
}

/**
 * A `YYYY-MM-DD` day as a UTC midnight.
 */
export function toUtc(day: string): number {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);

  return Date.UTC(year, month - 1, date);
}

// 🔏 Private Functions

/**
 * The days from the first of a span's months to the day before the month after the last.
 */
function getMonthSpan(
  day: string,
  months: number,
  offset: number,
): DateRangeValue {
  const [year = 0, month = 1] = day.split("-").map(Number);
  const index = year * 12 + month - 1;
  const first = index - (index % months) + offset * months;
  const after = first + months;

  return {
    from: toDay(Date.UTC(Math.floor(first / 12), first % 12, 1)),
    to: toDay(Date.UTC(Math.floor(after / 12), after % 12, 0)),
  };
}

/**
 * A UTC instant as its `YYYY-MM-DD` day.
 */
function toDay(instant: number): string {
  return new Date(instant).toISOString().slice(0, "YYYY-MM-DD".length);
}
