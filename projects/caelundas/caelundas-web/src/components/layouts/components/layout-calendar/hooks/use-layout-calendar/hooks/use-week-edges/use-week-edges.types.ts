import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * Events drawn whole, blocks for the rest, and each block's event.
 */
export interface EdgeBlocks {
  blocks: CalendarEventRecord[];
  kept: readonly CalendarEventRecord[];
  origins: Map<string, CalendarEventRecord>;
}

/**
 * The view's days as `YYYY-MM-DD`, and their zone.
 */
export interface EdgeOptions {
  firstDay: string;
  lastDay: string;
  timeZone: string;
}

/**
 * What week edges gives.
 */
export interface UseWeekEdgesResult {
  /**
   * Swaps events crossing days for blocks on their end days.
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
