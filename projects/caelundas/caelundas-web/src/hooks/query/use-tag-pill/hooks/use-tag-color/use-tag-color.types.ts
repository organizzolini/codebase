import type { CalendarEventTag } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Picks a tag pill's color.
 */
export interface UseTagColorResult {
  /**
   * The color of a tag's tree: one per tag root.
   */
  getTagColor: (tag: CalendarEventTag) => string;
  // TODO: Declare what the hook returns.
}
