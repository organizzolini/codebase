// 🏷️ Types

/**
 * What calendar range gives.
 */
export interface UseCalendarRangeResult {
  /**
   * The first and last day, as `YYYY-MM-DD`, a range layout shows.
   */
  getRangeDates: (
    anchor: Date,
    lastDay?: string,
  ) => { first: string; last: string };
}
