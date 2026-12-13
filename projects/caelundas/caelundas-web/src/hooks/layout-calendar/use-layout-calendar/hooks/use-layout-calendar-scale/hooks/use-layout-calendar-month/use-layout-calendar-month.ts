import { CONTAINED_GEOMETRY } from "../../../../../../../components/layouts/layout-calendar/layout-calendar.constants";

import type { UseLayoutCalendarMonthResult } from "./use-layout-calendar-month.types";

// 🧩 Hook

/**
 * Gives how the month lays out: scrolling inside itself and merging nothing, for it lists its own overflow.
 */
export function useLayoutCalendarMonth(): UseLayoutCalendarMonthResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { geometry: CONTAINED_GEOMETRY, tuning: undefined };
}
