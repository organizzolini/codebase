import { useMemo } from "react";

import { toUtc } from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities";
import {
  MAXIMUM_AGENDA_DAYS,
  TIMELINE_SCALES,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.constants";
import { isMetricView } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities";
import { DAY_MILLISECONDS } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.constants";
import {
  getViewWindows,
  parseCalendarDate,
} from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import type {
  DateRangeValue,
  DateWindowSearch,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type {
  CalendarViewName,
  TimelineScale,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UsePickerRangeResult } from "./use-picker-range.types";

// 🧩 Hook

/**
 * Reads a picked range: its days, its text, its dates and the link's window for it.
 */
export function usePickerRange(): UsePickerRangeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The smallest timeline scale whose span, opened on a range's first day, holds it all.
     */
    const fitScale = (range: DateRangeValue): TimelineScale => {
      const anchor = parseCalendarDate(range.from, new Date());

      for (const scale of TIMELINE_SCALES) {
        const { visible } = getViewWindows("timeline", anchor, { scale });

        if (visible.end.getTime() > toUtc(range.to)) {
          return scale;
        }
      }

      return "year";
    };
    /**
     * How many days a range holds, both ends included.
     */
    const countRangeDays = (range: DateRangeValue): number => {
      return (
        Math.round((toUtc(range.to) - toUtc(range.from)) / DAY_MILLISECONDS) + 1
      );
    };
    /**
     * Reads a range as one day or `from – to`, the form the toolbar's titles take.
     */
    const formatRange = (range: DateRangeValue): string => {
      return range.from === range.to
        ? range.from
        : `${range.from} – ${range.to}`;
    };
    /**
     * A `YYYY-MM-DD` day as the picker's calendar draws it, at local midnight.
     */
    const toLocalDate = (day: string): Date => {
      const [year = 0, month = 1, date = 1] = day.split("-").map(Number);

      return new Date(year, month - 1, date);
    };
    /**
     * The `YYYY-MM-DD` day of a date the picker's calendar handed back.
     */
    const toLocalDay = (date: Date): string => {
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");

      return `${date.getFullYear()}-${month}-${day}`;
    };
    /**
     * The link's window for a range: the table's days, the timeline's fitting scale, or the first day.
     */
    const toWindowSearch = (
      view: CalendarViewName,
      range: DateRangeValue,
    ): DateWindowSearch => {
      if (view === "table" || isMetricView(view)) {
        return {
          date: range.from,
          days: Math.min(MAXIMUM_AGENDA_DAYS, countRangeDays(range)),
        };
      }

      if (view === "timeline") {
        return { date: range.from, scale: fitScale(range) };
      }

      return { date: range.from };
    };

    return {
      countRangeDays,
      formatRange,
      toLocalDate,
      toLocalDay,
      toWindowSearch,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
