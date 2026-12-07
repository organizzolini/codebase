import type { CalendarEventRecord } from "../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { TimelineRows } from "../../../../../components/layouts/timeline/timeline.types";

// 🏷️ Types

/**
 * What ungrouped rows gives.
 */
export interface UseUngroupedRowsResult {
  /**
   * Every event on the one row an ungrouped timeline has.
   */
  toUngroupedRows: (events: readonly CalendarEventRecord[]) => TimelineRows;
}
