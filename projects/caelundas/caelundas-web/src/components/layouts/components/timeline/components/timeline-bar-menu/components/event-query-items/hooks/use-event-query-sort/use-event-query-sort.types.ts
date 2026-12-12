import type { CalendarEventRecord } from "../../../../../../../calendar-loader/calendar-records.types";
import type {
  EventQuerySections,
  EventQueryValue,
} from "../../../../../../../event-menu/event-menu.types";

// 🏷️ Types

/**
 * What the hook gives: the Sort by choices of an event.
 */
export interface UseEventQuerySortResult {
  /**
   * Lists the tags and timings an event can sort by.
   */
  buildSortSections: (
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ) => EventQuerySections;
}
