import { useCallback } from "react";

import { addCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import {
  DAYS_PER_WEEK,
  MILLISECONDS_PER_DAY,
} from "../../components/layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";

import type { UseWeekNumberResult } from "./use-week-number.types";

// 🧩 Hook

/**
 * Gives the week number function.
 */
export function useWeekNumber(): UseWeekNumberResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The ISO week number of a Sunday's week, by its Thursday.
   */
  const getWeekNumber = useCallback((sunday: string): number => {
    const thursday = new Date(`${addCalendarDays(sunday, 4)}T12:00:00.000Z`);
    const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1, 12);
    const days = Math.round(
      (thursday.getTime() - yearStart) / MILLISECONDS_PER_DAY,
    );

    return Math.floor(days / DAYS_PER_WEEK) + 1;
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { getWeekNumber };
}
