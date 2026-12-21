import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";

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
   * The day's events in the order given, each once.
   */
  listDayEvents: (
    events: readonly CalendarEventRecord[],
    day: string,
    timeZone: string,
  ) => OverflowRow[];
}
