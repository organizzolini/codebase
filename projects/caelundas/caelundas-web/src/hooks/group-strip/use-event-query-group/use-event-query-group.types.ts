import type {
  EventQuerySections,
  EventQueryValue,
} from "../../../components/events/event-query-menu/event-query-menu.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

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
