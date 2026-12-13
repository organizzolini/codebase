import { useCallback } from "react";

import {
  getRangeDays,
  shiftDays,
} from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { UseCalendarRangeResult } from "./use-calendar-range.types";

// 🧩 Hook

/**
 * Gives the first and last day of the range a layout shows.
 */
export function useCalendarRange(): UseCalendarRangeResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The first and last day, as `YYYY-MM-DD`, a range layout shows.
  const getRangeDates = useCallback(
    (anchor: Date, lastDay?: string): { first: string; last: string } => {
      const { end, start } = getRangeDays(anchor, lastDay);

      return {
        first: start.toISOString().slice(0, "YYYY-MM-DD".length),
        last: shiftDays(end, -1).toISOString().slice(0, "YYYY-MM-DD".length),
      };
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getRangeDates };
}
