import type { CalendarEventRecord } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQuerySections,
  EventQueryValue,
} from "../../../components/events/event-query-menu/event-query-menu.types";

// 🏷️ Types

/**
 * What the hook gives: the Group by choices of an event.
 */
export interface UseEventQueryGroupResult {
  /**
   * Lists the tags and periods an event can group by.
   */
  buildGroupSections: (
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ) => EventQuerySections;
}
