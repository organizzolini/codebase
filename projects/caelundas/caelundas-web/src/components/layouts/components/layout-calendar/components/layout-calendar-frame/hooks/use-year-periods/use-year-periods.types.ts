import type { YearGrid } from "../../components/calendar-year-grid/calendar-year-grid.types";

// 🏷️ Types

/**
 * What yearPeriods gives.
 */
export interface UseYearPeriodsResult {
  /**
   * The year around a day.
   */
  getYearGrid: (anchor: Date) => YearGrid;
}
