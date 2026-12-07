import type { CalendarEventRecord } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventLabel } from "../../../components/events/event-glyphs/components/calendar-glyphs/calendar-glyphs.types";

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
