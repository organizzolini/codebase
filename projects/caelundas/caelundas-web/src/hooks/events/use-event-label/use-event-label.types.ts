import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * An event's name: its pill glyphs, English name, and details.
 */
export interface EventLabel {
  /**
   * What the database says of the event beyond its name, or nothing when it
   * says nothing or only repeats the name.
   */
  details: string | undefined;
  /**
   * The symbols and emoji of the event's name, which is all a pill shows;
   * the whole name for an event with no symbols.
   */
  glyphs: string;
  /**
   * The event's name in English, without its symbols.
   */
  name: string;
}

/**
 * What event label gives.
 */
export interface UseEventLabelResult {
  /**
   * Splits an event's name into symbols and English words, starting.
   */
  getEventLabel: (event: CalendarEventRecord) => EventLabel;
}
