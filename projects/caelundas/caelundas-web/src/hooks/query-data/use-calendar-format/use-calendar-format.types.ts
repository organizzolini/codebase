import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What calendar format gives.
 */
export interface UseCalendarFormatResult {
  /**
   * Spells out an event's tag paths and its duration.
   */
  describeEvent: (event: CalendarEventRecord) => string;
  /**
   * Writes a day's heading in a zone, such as "Wed 25".
   */
  formatDayHeading: (day: Date, timeZone: string) => string;
  /**
   * Names a duration in centuries down to minutes, skipping zero units.
   */
  formatDuration: (minutes: number) => string;
  /**
   * Writes the times an event runs between, such as "10:20 AM.
   */
  formatEventRange: (
    event: Readonly<{ end: Date; start: Date }>,
    timeZone: string,
  ) => string;
  /**
   * Writes an event's start and end in a zone, adding years.
   */
  formatEventSpan: (start: Date, end: Date, timeZone: string) => string;
  /**
   * Writes one moment's day and time in a zone.
   */
  formatEventStamp: (
    date: Date,
    timeZone: string,
    withYear?: boolean,
  ) => string;
  /**
   * Writes the time of day an instant falls.
   */
  formatEventTime: (date: Date, timeZone: string) => string;
  /**
   * Writes when an event is in its own zone: an instant's.
   */
  formatEventWhen: (event: CalendarEventRecord) => string;
}
