// 🏷️ Types

/**
 * Formats an event's duration and its stamp.
 */
export interface UseEventStampResult {
  /**
   * Names a duration in days, hours and minutes, skipping zero units.
   */
  formatDuration: (minutes: number) => string;
  /**
   * Writes one moment's day and time in a zone.
   */
  formatEventStamp: (
    date: Date,
    timeZone: string,
    withYear?: boolean,
  ) => string;
  // TODO: Declare what the hook returns.
}
