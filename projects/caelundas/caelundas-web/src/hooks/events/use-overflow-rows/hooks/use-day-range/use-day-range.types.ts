import type { DayRange } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";

// 🏷️ Types

/**
 * What day range gives.
 */
export interface UseDayRangeResult {
  /**
   * The range of days from one day through another, one day.
   */
  getDayRange: (from: string, timeZone: string, lastDay?: string) => DayRange;
}
