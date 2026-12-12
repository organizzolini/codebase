import type { CalendarEventRecord } from "../../../calendar-loader/calendar-records.types";
import type { EdgeBlocks, EdgeOptions } from "./calendar-edges.types";

// 🏷️ Types

/**
 * What week edges gives.
 */
export interface UseWeekEdgesResult {
  /**
   * Adds a block for each long event's start day.
   */
  addEdgeBlocks: (
    events: readonly CalendarEventRecord[],
    options: Readonly<EdgeOptions>,
  ) => EdgeBlocks;
  /**
   * Whether an event id is a block marking where a long.
   */
  isEdgeId: (id: string) => boolean;
}
