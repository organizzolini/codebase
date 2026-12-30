// 🏷️ Types

/**
 * What day format gives.
 */
export interface UseDayFormatResult {
  /**
   * Writes a day's heading in a zone, such as "Wed 25".
   */
  formatDayHeading: (day: Date, timeZone: string) => string;
  /**
   * Writes a day's heading, then its month and year.
   */
  formatDayName: (day: Date, timeZone: string) => string;
}
