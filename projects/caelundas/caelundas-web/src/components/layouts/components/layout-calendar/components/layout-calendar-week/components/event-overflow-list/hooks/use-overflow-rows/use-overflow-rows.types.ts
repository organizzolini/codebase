import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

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
