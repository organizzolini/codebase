// 🏷️ Types

/**
 * What the instant writers give.
 */
export interface UseEventStampsResult {
  /**
   * Writes a day's heading in a zone, such as "Wed 25".
   */
  formatDayHeading: (day: Date, timeZone: string) => string;
  /**
   * Writes one moment's day and time in a zone, with the year on request, or an open edge's label.
   */
  formatEventStamp: (
    date: Date | null,
    timeZone: string,
    withYear?: boolean,
  ) => string;
  /**
   * Writes the time of day an instant falls on in a zone, such as "10:20 AM", or an open edge's label.
   */
  formatEventTime: (date: Date | null, timeZone: string) => string;
  /**
   * Reads the calendar year of an instant in a zone.
   */
  readYear: (date: Date, timeZone: string) => string;
}
