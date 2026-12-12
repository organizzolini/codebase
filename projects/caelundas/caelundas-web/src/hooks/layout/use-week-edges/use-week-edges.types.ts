import type {
  EdgeBlocks,
  EdgeOptions,
} from "../../../components/layouts/layout-calendar-week/components/calendar-edges/calendar-edges.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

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
