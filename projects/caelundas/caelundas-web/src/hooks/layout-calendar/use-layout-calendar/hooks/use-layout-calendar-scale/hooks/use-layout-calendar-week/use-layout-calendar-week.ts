import {
  CONTAINED_GEOMETRY,
  SCROLLING_GEOMETRY,
} from "../../../../../../../components/layouts/layout-calendar/layout-calendar.constants";
import { CLUSTER_TUNING } from "../../../../../use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import type { UseLayoutCalendarWeekResult } from "./use-layout-calendar-week.types";

// 🧩 Hook

/**
 * Gives how the week lays out: on a phone it scrolls sideways under a sticky hour column; its busy days merge into counted blocks.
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
    geometry: compact ? SCROLLING_GEOMETRY : CONTAINED_GEOMETRY,
    tuning: CLUSTER_TUNING.week,
  };
}
