import type {
  CalendarEventRecord,
  EventFacetValue,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryTag } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Collects the tags of a field and wraps them for the query.
 */
export interface UseTagCollectResult {
  /**
   * The ids of a field's tags the event carries.
   */
  collectFieldTagIds: (
    event: Readonly<CalendarEventRecord>,
    field: Readonly<EventGroupField>,
  ) => Set<string> | undefined;
  /**
   * One tag as a menu offers it, with its lead symbol.
   */
  toQueryTag: (field: EventGroupField, value: EventFacetValue) => EventQueryTag;
  // TODO: Declare what the hook returns.
}
