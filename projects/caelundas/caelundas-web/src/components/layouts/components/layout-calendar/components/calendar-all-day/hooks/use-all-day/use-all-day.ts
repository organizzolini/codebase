import { useCallback } from "react";

import { useWeekNumber } from "../../../../hooks/use-week-number/use-week-number";
import { NEXT_ALL_DAY_MODE } from "../../calendar-all-day.constants";

import { useAllDayGroups } from "./hooks/use-all-day-groups/use-all-day-groups";

import type { AllDayMode } from "../../calendar-all-day.types";
import type { UseAllDayResult } from "./use-all-day.types";

// 🧩 Hook

/**
 * Decides how many pills fit the all-day row, its next mode, each day's groups as pills or cards, and its label.
 */
export function useAllDay(): UseAllDayResult {
  // 🪝 Hooks
  const { partitionGroups } = useAllDayGroups();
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
   * Names the row's days: `Dec 4`, `Dec 13-19`, `Nov 29-Dec 5`.
   */
  const formatAllDayLabel = useCallback(
    (days: readonly string[]): string | undefined => {
      const ends = (days.length > 1 ? [days[0], days.at(-1)] : days).flatMap(
        (day) => (day === undefined ? [] : [new Date(`${day}T12:00:00.000Z`)]),
      );
      const labels = ends.map((date, index) => {
        const isSameMonth =
          date.getUTCMonth() === ends[index - 1]?.getUTCMonth();

        return date.toLocaleDateString("en-US", {
          day: "numeric",
          month: isSameMonth ? undefined : "short",
          timeZone: "UTC",
        });
      });

      return labels.length === 0 ? undefined : labels.join("-");
    },
    [],
  );

  /**
   * Names the week the days are of by its number: `W49`.
   */
  const formatAllWeekLabel = useCallback(
    (days: readonly string[]): string | undefined => {
      const [first] = days;

      return first === undefined
        ? undefined
        : `W${String(getWeekNumber(first))}`;
    },
    [getWeekNumber],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatAllDayLabel,
    formatAllWeekLabel,
    getFittingCount,
    getNextAllDayMode,
    partitionGroups,
  };
}
