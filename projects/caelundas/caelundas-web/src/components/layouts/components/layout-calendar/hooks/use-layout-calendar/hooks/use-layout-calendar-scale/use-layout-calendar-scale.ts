import { useLayoutCalendarDay } from "./hooks/use-layout-calendar-day/use-layout-calendar-day";
import { useLayoutCalendarMonth } from "./hooks/use-layout-calendar-month/use-layout-calendar-month";
import { useLayoutCalendarWeek } from "./hooks/use-layout-calendar-week/use-layout-calendar-week";

import type {
  UseLayoutCalendarScaleProperties,
  UseLayoutCalendarScaleResult,
} from "./use-layout-calendar-scale.types";

// 🧩 Hook

/**
 * Chooses how the month, the week or the day lays out, from the three that are always at hand.
 */
export function useLayoutCalendarScale(
  properties: Readonly<UseLayoutCalendarScaleProperties>,
): UseLayoutCalendarScaleResult {
  const { compact, filtersBelow, layout } = properties;

  // 🪝 Hooks
  const month = useLayoutCalendarMonth();
  const week = useLayoutCalendarWeek(compact, filtersBelow);
  const day = useLayoutCalendarDay(compact, filtersBelow);

  // 🏗 Setup
  const scale = {
    "calendar-day": day,
    "calendar-month": month,
    "calendar-week": week,
    // The app draws the year as it does the month.
    "calendar-year": month,
  }[layout];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { crowdingLimit: scale.crowdingLimit, geometry: scale.geometry };
}
