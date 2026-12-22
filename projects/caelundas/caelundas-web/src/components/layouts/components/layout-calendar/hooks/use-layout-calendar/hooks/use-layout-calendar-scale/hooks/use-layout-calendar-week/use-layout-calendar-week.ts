import {
  CONTAINED_GEOMETRY,
  SCROLLING_GEOMETRY,
} from "../../../../../../layout-calendar.constants";
import { CROWDING_LIMITS } from "../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import type { UseLayoutCalendarWeekResult } from "./use-layout-calendar-week.types";

// 🧩 Hook

/**
 * Gives how the week lays out: on a phone it scrolls sideways under a sticky hour column; its crowded times merge into counted blocks.
 */
export function useLayoutCalendarWeek(
  compact: boolean,
): UseLayoutCalendarWeekResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    crowdingLimit: CROWDING_LIMITS.week,
    geometry: compact ? SCROLLING_GEOMETRY : CONTAINED_GEOMETRY,
  };
}
