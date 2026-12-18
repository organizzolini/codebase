import type { CalendarEventRecord } from "../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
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
