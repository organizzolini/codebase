// 🏷️ Types

/**
 * What all day gives.
 */
export interface UseAllDayResult {
  /**
   * Names the row's days: `Dec 4` or `Dec 13-19`.
   */
  formatAllDayLabel: (days: readonly string[]) => string | undefined;
  /**
   * Names the days' week by its number: `W49`.
   */
  formatAllWeekLabel: (days: readonly string[]) => string | undefined;
}
