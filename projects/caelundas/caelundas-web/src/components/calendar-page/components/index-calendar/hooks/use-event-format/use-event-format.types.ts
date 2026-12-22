import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What event format gives.
 */
export interface UseEventFormatResult {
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
  formatDuration: (minutes: null | number) => string;
  /**
   * Writes the times an event runs between, such as "10:20 AM.
   */
  formatEventRange: (
    event: Readonly<{ end: Date | null; start: Date | null }>,
    timeZone: string,
  ) => string;
  /**
   * Writes an event's start and end in a zone, adding years.
   */
  formatEventSpan: (
    start: Date | null,
    end: Date | null,
    timeZone: string,
  ) => string;
  /**
   * Writes one moment's day and time in a zone.
   */
  formatEventStamp: (
    date: Date | null,
    timeZone: string,
    withYear?: boolean,
  ) => string;
  /**
   * Writes the time of day an instant falls.
   */
  formatEventTime: (date: Date | null, timeZone: string) => string;
  /**
   * Writes when an event is in its own zone: an instant's.
   */
  formatEventWhen: (event: CalendarEventRecord) => string;
}
