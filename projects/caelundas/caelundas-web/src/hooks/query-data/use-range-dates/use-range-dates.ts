import { toRangeDates } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { UseRangeDatesResult } from "./use-range-dates.types";

// 🧩 Hook

/**
 * Gives the first and last day of the range a layout shows.
 */
export function useRangeDates(): UseRangeDatesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getRangeDates: toRangeDates };
}
