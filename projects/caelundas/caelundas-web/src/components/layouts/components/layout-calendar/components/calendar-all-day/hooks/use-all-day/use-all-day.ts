import { useCallback } from "react";

import { toSunday } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useWeekNumber } from "../../../../hooks/use-week-number/use-week-number";

import type { UseAllDayResult } from "./use-all-day.types";

// 🧩 Hook

/**
 * Names the all-day row's days and its week.
 */
export function useAllDay(): UseAllDayResult {
  // 🪝 Hooks
  const { getWeekNumber } = useWeekNumber();

  // 🏗 Setup

  // 💪 Handlers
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
        : `W${String(getWeekNumber(toSunday(first)))}`;
    },
    [getWeekNumber],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatAllDayLabel,
    formatAllWeekLabel,
  };
}
