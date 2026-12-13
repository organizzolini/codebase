import type { DayRange } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * One event on a day, marked ongoing when begun earlier.
 */
export interface OverflowRow {
  ongoing: boolean;
  record: CalendarEventRecord;
}

/**
 * What a busy day's event list needs of its rows.
 */
export interface UseOverflowRowsResult {
  /**
   * The range of days from one day through another.
   */
  getDayRange: (from: string, timeZone: string, lastDay?: string) => DayRange;
  /**
   * Every row is one event's, as tall as its tags need.
   */
  getRowHeight: (
    row: Readonly<{ record: CalendarEventRecord }>,
    width: number,
  ) => number;
  /**
   * Names a row by its event.
   */
  getRowKey: (row: { record: CalendarEventRecord }) => string;
  /**
   * The day's events in the order given, each once.
   */
  listDayEvents: (
    events: readonly CalendarEventRecord[],
    day: string,
    timeZone: string,
  ) => OverflowRow[];
}
