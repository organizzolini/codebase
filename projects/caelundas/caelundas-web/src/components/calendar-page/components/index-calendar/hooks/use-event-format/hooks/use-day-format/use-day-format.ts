import { useCallback } from "react";

import type { UseDayFormatResult } from "./use-day-format.types";

// 🧩 Hook

/**
 * Writes a day as its short heading and as its name in full.
 */
export function useDayFormat(): UseDayFormatResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Writes a day's heading in a zone, such as "Wed 25".
   */
  const formatDayHeading = useCallback(
    (day: Date, timeZone: string): string => {
      const weekday = day.toLocaleDateString("en-US", {
        timeZone,
        weekday: "short",
      });
      const date = day.toLocaleDateString("en-US", {
        day: "numeric",
        timeZone,
      });

      return `${weekday} ${date}`;
    },
    [],
  );

  /**
   * Writes a day's heading with its month and year, such as "Wed 25, March 2026".
   */
  const formatDayName = useCallback(
    (day: Date, timeZone: string): string =>
      `${formatDayHeading(day, timeZone)}, ${day.toLocaleDateString("en-US", { month: "long", timeZone, year: "numeric" })}`,
    [formatDayHeading],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatDayHeading, formatDayName };
}
