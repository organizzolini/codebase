// 🏷️ Types

/**
 * What range dates gives.
 */
export interface UseRangeDatesResult {
  /**
   * The first and last day, as `YYYY-MM-DD`, a range layout shows.
   */
  getRangeDates: (
    anchor: Date,
    lastDay?: string,
    maximumDays?: number,
  ) => { first: string; last: string };
}
