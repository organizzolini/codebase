import { useMemo } from "react";

import { DAYS_PER_WEEK } from "../../../components/calendar-display/events-calendar/components/calendar-month/calendar-month.constants";
import {
  addCalendarDays,
  formatCalendarDate,
} from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import { useMonthFiling } from "./hooks/use-month-filing/use-month-filing";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  MonthGrid,
  MonthIndex,
} from "../../../components/calendar-display/events-calendar/components/calendar-month/calendar-month.types";
import type { UseMonthGridResult } from "./use-month-grid.types";

// 🧩 Hook

/**
 * Draws a month's weeks and files events under their days.
 */
export function useMonthGrid(): UseMonthGridResult {
  // 🪝 Hooks
  const { clampDays, fileByWeek } = useMonthFiling();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The first date of a weekday in the month, Sunday being 0. */
    const getFirstWeekdayDate = (firstDay: string, weekday: number): string => {
      const first = new Date(`${firstDay}T12:00:00.000Z`).getUTCDay();

      return addCalendarDays(
        firstDay,
        (weekday - first + DAYS_PER_WEEK) % DAYS_PER_WEEK,
      );
    };
    const getMonthGrid = (anchor: Date): MonthGrid => {
      const year = anchor.getUTCFullYear();
      const month = anchor.getUTCMonth();
      const first = new Date(Date.UTC(year, month, 1));
      const last = new Date(Date.UTC(year, month + 1, 0));
      const firstDay = first.toISOString().slice(0, 10);
      const lastDay = last.toISOString().slice(0, 10);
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
    };
    /** Lists the days an event touches. */
    const getEventDays = (
      event: CalendarEventRecord,
      timeZone: string,
    ): { from: string; through: string } => {
      return {
        from: formatCalendarDate(event.start, timeZone),
        through: formatCalendarDate(
          new Date(Math.max(event.start.getTime(), event.end.getTime() - 1)),
          timeZone,
        ),
      };
    };
    const indexMonthEvents = (
      events: readonly CalendarEventRecord[],
      grid: MonthGrid,
      timeZone: string,
    ): MonthIndex => {
      const drawn = {
        from: grid.weeks[0]?.[0] ?? grid.firstDay,
        through: grid.weeks.at(-1)?.at(-1) ?? grid.lastDay,
      };
      const index: MonthIndex = {
        allMonth: [],
        byDay: new Map(),
        byWeek: new Map(),
      };

      for (const event of events) {
        const days = getEventDays(event, timeZone);

        if (days.from <= grid.firstDay && days.through >= grid.lastDay) {
          index.allMonth.push(event);
        } else {
          fileByWeek(index, event, {
            days: clampDays(days, drawn),
            weeks: grid.weeks,
          });
        }
      }

      return index;
    };

    return { getFirstWeekdayDate, getMonthGrid, indexMonthEvents };
  }, [fileByWeek, clampDays, formatCalendarDate]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
