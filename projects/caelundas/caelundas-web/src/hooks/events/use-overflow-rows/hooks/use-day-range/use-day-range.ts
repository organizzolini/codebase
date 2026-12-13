import { useCallback } from "react";

import { addCalendarDays } from "../../../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { DayRange } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { UseDayRangeResult } from "./use-day-range.types";

// 🧩 Hook

/**
 * Gives the range of days a busy day's rows are listed under.
 */
export function useDayRange(): UseDayRangeResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The range of days from one day through another, one day when no last day is given.
  const getDayRange = useCallback(
    (from: string, timeZone: string, lastDay: string = from): DayRange => ({
      from,
      through: addCalendarDays(lastDay, 1),
      timeZone,
    }),
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getDayRange };
}
