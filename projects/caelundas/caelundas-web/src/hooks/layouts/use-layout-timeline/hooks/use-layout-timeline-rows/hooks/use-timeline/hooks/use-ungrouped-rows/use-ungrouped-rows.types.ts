import type { TimelineRows } from "../../../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { CalendarEventRecord } from "../../../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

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
