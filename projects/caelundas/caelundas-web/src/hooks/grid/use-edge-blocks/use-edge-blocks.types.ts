import type {
  EdgeBlocks,
  EdgeOptions,
} from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-edges/calendar-edges.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Adds blocks marking where a long event starts and ends.
 */
export interface UseEdgeBlocksResult {
  /**
   * Adds a block for each long event's start day, from its start to midnight, and its end day, from midnight to its end.
   */
  addEdgeBlocks: (
    events: readonly CalendarEventRecord[],
    options: Readonly<EdgeOptions>,
  ) => EdgeBlocks;
  /**
   * Whether an event id is a block marking where a long event starts or ends.
   */
  isEdgeId: (id: string) => boolean;
  // TODO: Declare what the hook returns.
}
