import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventLabel } from "../../../components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.types";

// 🏷️ Types

/**
 * Splits an event's name into symbols and words.
 */
export interface UseEventLabelResult {
  /**
   * Splits an event's name into symbols and English words, starting where its note says; a cluster is all words.
   */
  getEventLabel: (event: CalendarEventRecord) => EventLabel;
  // TODO: Declare what the hook returns.
}
