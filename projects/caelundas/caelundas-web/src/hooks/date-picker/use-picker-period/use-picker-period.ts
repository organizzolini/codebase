import { useMemo } from "react";

import { MODE_MONTHS } from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.constants";
import { DAY_MILLISECONDS } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.constants";
import {
  addCalendarDays,
  getViewWindows,
} from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import type {
  DatePickerMode,
  DateRangeValue,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type {
  CalendarViewName,
  TimelineScale,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UsePickerPeriodResult } from "./use-picker-period.types";

// 🧩 Hook

/**
 * Finds the period and range the date picker shows.
 */
export function usePickerPeriod(): UsePickerPeriodResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A `YYYY-MM-DD` day as a UTC midnight.
     */
    const toUtc = (day: string): number => {
      const [year = 0, month = 1, date = 1] = day.split("-").map(Number);

      return Date.UTC(year, month - 1, date);
    };
    /**
     * A UTC instant as its `YYYY-MM-DD` day.
     */
    const toDay = (instant: number): string => {
      return new Date(instant).toISOString().slice(0, "YYYY-MM-DD".length);
    };
    /** The days from the first of a span's months to its last. */
    const getMonthSpan = (
      day: string,
      months: number,
      offset: number,
    ): DateRangeValue => {
      const [year = 0, month = 1] = day.split("-").map(Number);
      const index = year * 12 + month - 1;
      const first = index - (index % months) + offset * months;
      const after = first + months;

      return {
        from: toDay(Date.UTC(Math.floor(first / 12), first % 12, 1)),
        to: toDay(Date.UTC(Math.floor(after / 12), after % 12, 0)),
      };
    };
    /** The span of a mode that holds a day. */
    const getPeriod = (
      mode: DatePickerMode,
      day: string,
      offset = 0,
    ): DateRangeValue => {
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
    };
    /** The days a view shows now. */
    const getPickerRange = (
      view: CalendarViewName,
      anchor: Date,
      options: Readonly<{
        agendaDays?: number | undefined;
        scale?: TimelineScale | undefined;
      }>,
    ): DateRangeValue => {
      const day = toDay(anchor.getTime());

      if (view === "month") {
        return getPeriod("month", day);
      }

      const { visible } = getViewWindows(view, anchor, options);

      return {
        from: toDay(visible.start.getTime()),
        to: toDay(visible.end.getTime() - DAY_MILLISECONDS),
      };
    };

    return { getPeriod, getPickerRange, toUtc };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
