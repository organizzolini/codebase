import type { TimelineRows } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseGanttEventsResult } from "../use-gantt-events/use-gantt-events.types";

// 🏷️ Types

/**
 * What ungrouped rows takes.
 */
export interface UseUngroupedRowsInput {
  /**
   * One event drawn in one row, read-only.
   */
  toGanttEvent: UseGanttEventsResult["toGanttEvent"];
}

/**
 * What ungrouped rows gives.
 */
export interface UseUngroupedRowsResult {
  /**
   * Every event on the one row an ungrouped timeline has.
   */
  toUngroupedRows: (events: readonly CalendarEventRecord[]) => TimelineRows;
}
