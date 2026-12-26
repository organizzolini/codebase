import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  EventQueryAttribute,
  EventQuerySections,
  EventQueryValue,
} from "../../event-menu.types";

// 🏷️ Types

/**
 * What event query filter gives.
 */
export interface UseEventQueryFilterResult {
  /**
   * The Filter by choices of an event: its attributes and timings.
   */
  buildFilterSections: (
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ) => EventQuerySections;
  /**
   * Whether a filter takes the attribute: one the event carries.
   */
  isAttributeFilterable: (attribute: Readonly<EventQueryAttribute>) => boolean;
}
