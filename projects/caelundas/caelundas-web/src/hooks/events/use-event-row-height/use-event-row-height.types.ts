import type { CalendarEventTag } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Sizes an event row by its wrapped tags.
 */
export interface UseEventRowHeightResult {
  /**
   * Height of an event row `width` pixels wide: its name and duration, plus a line per wrapped tag line.
   */
  getEventRowHeight: (
    tags: readonly CalendarEventTag[],
    width: number,
  ) => number;
  // TODO: Declare what the hook returns.
}
