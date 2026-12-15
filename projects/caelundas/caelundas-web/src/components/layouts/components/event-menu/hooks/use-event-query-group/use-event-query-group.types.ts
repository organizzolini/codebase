import type { CalendarEventRecord } from "../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  EventQuerySections,
  EventQueryValue,
} from "../../event-menu.types";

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
