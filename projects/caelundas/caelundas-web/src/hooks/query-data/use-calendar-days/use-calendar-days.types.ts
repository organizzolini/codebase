// 🏷️ Types

/**
 * What calendar days gives.
 */
export interface UseCalendarDaysResult {
  /**
   * Writes the zone's calendar day for an instant as `YYYY-MM-DD`.
   */
  formatCalendarDate: (date: Date, timeZone: string) => string;
  /**
   * The instant a `YYYY-MM-DD` day begins in a zone.
   */
  getZonedMidnight: (day: string, timeZone: string) => Date;
  /**
   * Whether a span of days, as `YYYY-MM-DD`, is one whole calendar.
   */
  isWholeMonth: (first: string, last: string) => boolean;
}
