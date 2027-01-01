import {
  PAGE_WEEK_GEOMETRY,
  SCROLLING_GEOMETRY,
  WEEK_GEOMETRY,
} from "../../../../../../layout-calendar.constants";
import { CROWDING_LIMITS } from "../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import type { UseLayoutCalendarWeekResult } from "./use-layout-calendar-week.types";

// 🧩 Hook

/**
 * Gives how the week lays out: sideways on a phone, with the page under floating filters; crowded times merge into counted blocks.
 */
export function useLayoutCalendarWeek(
  compact: boolean,
  filtersBelow = false,
): UseLayoutCalendarWeekResult {
  // 🪝 Hooks

  // 🏗 Setup
  const wide = filtersBelow ? PAGE_WEEK_GEOMETRY : WEEK_GEOMETRY;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    crowdingLimit: CROWDING_LIMITS.week,
    geometry: compact ? SCROLLING_GEOMETRY : wide,
  };
}
