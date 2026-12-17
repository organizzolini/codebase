import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type {
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../event-menu.types";

// 🏷️ Types

/**
 * What event query filter gives.
 */
export interface UseEventQueryFilterResult {
  /**
   * The Filter by choices of an event: its tags and timings.
   */
  buildFilterSections: (
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ) => EventQuerySections;
  /**
   * Whether a filter takes the tag: one the event carries.
   */
  isTagFilterable: (tag: Readonly<EventQueryTag>) => boolean;
}
