// 🏷️ Types

/**
 * What the instant writers give.
 */
export interface UseEventStampsResult {
  /**
   * Writes one moment's day and time in a zone, with the year on request.
   */
  formatEventStamp: (
    date: Date,
    timeZone: string,
    withYear?: boolean,
  ) => string;
  /**
   * Writes the time of day an instant falls on in a zone, such as "10:20 AM".
   */
  formatEventTime: (date: Date, timeZone: string) => string;
  /**
   * Reads the calendar year of an instant in a zone.
   */
  readYear: (date: Date, timeZone: string) => string;
}
