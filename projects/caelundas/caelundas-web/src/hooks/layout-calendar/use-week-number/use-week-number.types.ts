// 🏷️ Types

/**
 * What the week number gives.
 */
export interface UseWeekNumberResult {
  /**
   * The ISO week number of the week that starts on a Sunday.
   */
  getWeekNumber: (sunday: string) => number;
}
