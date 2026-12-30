import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What useSkyfieldOverlays returns.
 */
export interface UseSkyfieldOverlaysResult {
  /**
   * The bodies with an event in the layout's days.
   */
  bodySlugs: readonly string[];
  /**
   * The events around the moment of the sky.
   */
  events: readonly CalendarEventRecord[];
}
