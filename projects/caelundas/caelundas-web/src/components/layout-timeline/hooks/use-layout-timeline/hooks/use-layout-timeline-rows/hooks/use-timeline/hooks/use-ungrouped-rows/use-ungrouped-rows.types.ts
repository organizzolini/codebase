import type { CalendarEventRecord } from "../../../../../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { TimelineRows } from "../../../../../../../../layout-timeline.types";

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
