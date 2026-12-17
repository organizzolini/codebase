import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type {
  EventQuerySections,
  EventQueryValue,
} from "../../event-menu.types";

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
