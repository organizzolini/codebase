import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What the events behind a layout plot.
 */
export interface SkyfieldOverlays {
  /**
   * The bodies with an event in the layout's days.
   */
  bodySlugs: readonly string[];
  /**
   * The events around the moment of the sky.
   */
  events: readonly CalendarEventRecord[];
}

/**
 * What useSkyfieldOverlays returns.
 */
export interface UseSkyfieldOverlaysResult extends SkyfieldOverlays {
  /**
   * Whether an answer is still on its way.
   */
  isUnread: boolean;
}
