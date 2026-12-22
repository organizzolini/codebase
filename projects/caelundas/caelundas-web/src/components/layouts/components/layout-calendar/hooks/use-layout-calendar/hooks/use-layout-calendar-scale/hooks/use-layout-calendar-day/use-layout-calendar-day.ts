import { CONTAINED_GEOMETRY } from "../../../../../../layout-calendar.constants";
import { CROWDING_LIMITS } from "../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import type { UseLayoutCalendarDayResult } from "./use-layout-calendar-day.types";

// 🧩 Hook

/**
 * Gives how the day lays out: within itself, merging only where crowded, and as a week on a phone's one column.
 */
export function useLayoutCalendarDay(
  compact: boolean,
): UseLayoutCalendarDayResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    crowdingLimit: CROWDING_LIMITS[compact ? "week" : "day"],
    geometry: CONTAINED_GEOMETRY,
  };
}
