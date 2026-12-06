import type { CalendarEventRecord } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EdgeBlocks,
  EdgeOptions,
} from "../../../components/layouts/week/components/calendar-edges/calendar-edges.types";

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
