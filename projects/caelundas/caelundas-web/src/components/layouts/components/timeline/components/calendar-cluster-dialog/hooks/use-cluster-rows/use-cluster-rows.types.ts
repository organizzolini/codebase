import type { CalendarEventRecord } from "../../../../../calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * What a cluster's event list needs of its rows.
 */
export interface UseClusterRowsResult {
  /**
   * Every row is one event's, as tall as its tags need.
   */
  getRowHeight: (record: CalendarEventRecord, width: number) => number;
  /**
   * Names a row by its event.
   */
  getRowKey: (record: CalendarEventRecord) => string;
}
