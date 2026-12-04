import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Lists, names and sizes the rows of a day's overflow list.
 */
export interface UseOverflowRowsResult {
  /**
   * Names a row by its event.
   */
  getEventRowKey: (row: { record: CalendarEventRecord }) => string;
  /**
   * Every row of the list is one event's, as tall as its tags need.
   */
  getRowHeight: (
    row: Readonly<{ record: CalendarEventRecord }>,
    width: number,
  ) => number;
  /**
   * The day's events by start then name, each once; one begun earlier is marked ongoing.
   */
  listDayEvents: (
    events: readonly CalendarEventRecord[],
    day: string,
    timeZone: string,
  ) => { ongoing: boolean; record: CalendarEventRecord }[];
  // TODO: Declare what the hook returns.
}
