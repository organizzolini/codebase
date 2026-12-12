import type { EventLabel } from "../../../components/events/event-glyphs/components/calendar-glyphs/calendar-glyphs.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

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
