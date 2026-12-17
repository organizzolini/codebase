import { useCallback } from "react";

import { getMonthGrid } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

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
