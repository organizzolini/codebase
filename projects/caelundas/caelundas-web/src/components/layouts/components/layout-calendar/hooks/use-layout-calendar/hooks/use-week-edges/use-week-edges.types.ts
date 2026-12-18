import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

// 🏷️ Types

/**
 * The blocks marking long events' ends, and each one's event.
 */
export interface EdgeBlocks {
  blocks: CalendarEventRecord[];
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
