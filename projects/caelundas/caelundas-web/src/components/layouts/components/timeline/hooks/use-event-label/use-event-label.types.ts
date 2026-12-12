import type { CalendarEventRecord } from "../../../calendar-loader/calendar-records.types";
import type { EventLabel } from "../use-timeline/calendar-glyphs.types";

// 🏷️ Types

/**
 * What event label gives.
 */
export interface UseEventLabelResult {
  /**
   * Splits an event's name into symbols and English words, starting.
   */
  getEventLabel: (event: CalendarEventRecord) => EventLabel;
}
