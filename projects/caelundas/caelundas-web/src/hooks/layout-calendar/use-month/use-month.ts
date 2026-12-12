import { useCallback } from "react";

import { DAYS_PER_WEEK } from "../../../components/layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.constants";
import { addCalendarDays } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import { useMonthFiles } from "./hooks/use-month-files/use-month-files";

import type {
  MonthGrid,
  MonthIndex,
} from "../../../components/layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseMonthResult } from "./use-month.types";

// 🧩 Hook

/**
 * Gives the month's Sunday-to-Saturday weeks and files each event under the days it runs through.
 */
export function useMonth(): UseMonthResult {
  // 🪝 Hooks
  const { clampDays, fileByWeek, getEventDays } = useMonthFiles();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Sunday-to-Saturday weeks covering the month's first through last day.
   */
  const getMonthGrid = useCallback((anchor: Date): MonthGrid => {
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
  }, []);

  /**
   * Files events under their days, apart from whole-month and whole-week ones.
   */
  const indexMonthEvents = useCallback(
    (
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
    },
    [clampDays, fileByWeek, getEventDays],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getMonthGrid, indexMonthEvents };
}
