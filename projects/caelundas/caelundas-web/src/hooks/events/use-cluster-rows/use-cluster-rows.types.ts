import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Names and sizes the rows of a cluster's event list.
 */
export interface UseClusterRowsResult {
  /**
   * Names a row by its event.
   */
  getEventRowKey: (record: CalendarEventRecord) => string;
  /**
   * Every row of the list is one event's, as tall as its tags need.
   */
  getRowHeight: (record: CalendarEventRecord, width: number) => number;
  // TODO: Declare what the hook returns.
}
