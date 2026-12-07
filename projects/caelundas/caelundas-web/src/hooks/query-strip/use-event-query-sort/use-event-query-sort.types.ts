import type { CalendarEventRecord } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQuerySections,
  EventQueryValue,
} from "../../../components/events/event-query-menu/event-query-menu.types";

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
