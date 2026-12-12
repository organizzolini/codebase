import type { CalendarEventRecord } from "../../../../../calendar-loader/calendar-records.types";
import type { TimelineRows } from "../../../../timeline.types";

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
