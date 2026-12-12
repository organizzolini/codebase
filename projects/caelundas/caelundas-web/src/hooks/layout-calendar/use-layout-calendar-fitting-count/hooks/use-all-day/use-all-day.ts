import { useCallback } from "react";

import { NEXT_ALL_DAY_MODE } from "../../../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.constants";
import { useWeekNumber } from "../../../use-week-number/use-week-number";

import { useAllDayGroups } from "./hooks/use-all-day-groups/use-all-day-groups";

import type { AllDayMode } from "../../../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { UseAllDayResult } from "./use-all-day.types";

// 🧩 Hook

/**
 * Decides how many pills fit the all-day row, its next mode, each day's groups as pills or cards, and its label.
 */
export function useAllDay(): UseAllDayResult {
  // 🪝 Hooks
  const { getAllDayRecords, partitionGroups } = useAllDayGroups();
  const { getWeekNumber } = useWeekNumber();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * How many pills fit the row: all, or leaving room for "+N".
   */
  const getFittingCount = useCallback(
    (
      widths: readonly number[],
      available: number,
      gaps: Readonly<{ gap: number; moreWidth: number }>,
    ): number => {
      // A row with no width yet, as before it is laid out, hides nothing.
      if (available <= 0) {
        return widths.length;
      }

      let used = 0;

      for (const [index, width] of widths.entries()) {
        used += width + (index === 0 ? 0 : gaps.gap);
      }

      if (used <= available) {
        return widths.length;
      }

      let count = 0;
      let taken = 0;

      for (const width of widths) {
        const next = taken + width + (count === 0 ? 0 : gaps.gap);

        if (next + gaps.gap + gaps.moreWidth > available) {
          break;
        }

        taken = next;
        count += 1;
      }

      return count;
    },
    [],
  );

  /**
   * The next state, wrapping from every event back to slim row.
   */
  const getNextAllDayMode = useCallback((mode: AllDayMode): AllDayMode => {
    return NEXT_ALL_DAY_MODE[mode];
  }, []);

  /**
   * Names the row's days: `Dec 4` for one day, `W49` for several.
   */
  const formatAllDayLabel = useCallback(
    (days: readonly string[]): string | undefined => {
      const [first] = days;

      if (first === undefined) {
        return undefined;
      }

      if (days.length > 1) {
        return `W${String(getWeekNumber(first))}`;
      }

      const date = new Date(`${first}T12:00:00.000Z`);
      const month = date.toLocaleDateString("en-US", {
        month: "short",
        timeZone: "UTC",
      });

      return `${month} ${String(date.getUTCDate())}`;
    },
    [getWeekNumber],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatAllDayLabel,
    getAllDayRecords,
    getFittingCount,
    getNextAllDayMode,
    partitionGroups,
  };
}
