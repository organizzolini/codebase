import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Writes an event's time, duration and tags as text.
 */
export interface UseEventFormatResult {
  /**
   * Spells out an event's tag paths and its duration, for the screen readers
   * an event's short label leaves them out for.
   */
  describeEvent: (event: CalendarEventRecord) => string;
  /**
   * Writes a day's heading in a zone, such as "Wed 25".
   */
  formatDayHeading: (day: Date, timeZone: string) => string;
  /**
   * Writes the times an event runs between, such as "10:20 AM – 11:05 AM"; an instant is its time alone.
   */
  formatEventRange: (
    event: Readonly<{ end: Date; start: Date }>,
    timeZone: string,
  ) => string;
  /**
   * Writes an event's start and end in a zone, adding years when it crosses one.
   */
  formatEventSpan: (start: Date, end: Date, timeZone: string) => string;
  /**
   * Writes the time of day an instant falls on in a zone, such as "10:20 AM"; plain space, not narrow.
   */
  formatEventTime: (date: Date, timeZone: string) => string;
  /**
   * Writes when an event is in its own zone: an instant's day and time, or its span and duration.
   */
  formatEventWhen: (event: CalendarEventRecord) => string;
  // TODO: Declare what the hook returns.
}
