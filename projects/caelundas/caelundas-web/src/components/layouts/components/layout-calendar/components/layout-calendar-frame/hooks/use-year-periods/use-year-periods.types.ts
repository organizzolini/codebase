import type {
  YearGrid,
  YearPeriod,
} from "../../components/calendar-year-grid/calendar-year-grid.types";

// 🏷️ Types

/**
 * What yearPeriods gives.
 */
export interface UseYearPeriodsResult {
  /**
   * The year around a day.
   */
  getYearGrid: (anchor: Date) => YearGrid;
  /**
   * Every period of the year that has a bar, top to bottom.
   */
  listYearPeriods: (grid: Readonly<YearGrid>) => YearPeriod[];
}
