import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { TimelineRows } from "../../../../../../layout-timeline.types";
import type { UseGanttEventsResult } from "../../../use-gantt-events/use-gantt-events.types";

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
