import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryTagRule } from "../../../../../components/calendar-events/event-query-menu/components/event-query-content/event-query-content.types";
import type { EventQueryItem } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Builds the menu rows of an event's tag tree.
 */
export interface UseTagItemsResult {
  /**
   * The event's tag tree as menu rows.
   */
  buildTagItems: (
    event: Readonly<CalendarEventRecord>,
    fields: readonly EventGroupField[],
    rule: Readonly<EventQueryTagRule>,
  ) => EventQueryItem[];
  // TODO: Declare what the hook returns.
}
