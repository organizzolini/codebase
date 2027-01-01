import {
  CONTAINED_GEOMETRY,
  PAGE_GEOMETRY,
} from "../../../../../../layout-calendar.constants";
import { CROWDING_LIMITS } from "../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import type { UseLayoutCalendarDayResult } from "./use-layout-calendar-day.types";

// 🧩 Hook

/**
 * Gives how the day lays out: within itself, or with a wide page under floating filters, merging as a week on a phone.
 */
export function useLayoutCalendarDay(
  compact: boolean,
  filtersBelow = false,
): UseLayoutCalendarDayResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    crowdingLimit: CROWDING_LIMITS[compact ? "week" : "day"],
    geometry: filtersBelow && !compact ? PAGE_GEOMETRY : CONTAINED_GEOMETRY,
  };
}
