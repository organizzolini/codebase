import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";

// 🏷️ Types

/**
 * Builds the Sort by choices of an event.
 */
export interface UseSortSectionsResult {
  /**
   * The Sort by choices of an event: its ordering tags, start, end.
   */
  buildSortSections: (
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ) => EventQuerySections;
  /**
   * Whether a sort ranks by the tag: its root with tags beneath.
   */
  isTagSortable: (tag: Readonly<EventQueryTag>) => boolean;
  // TODO: Declare what the hook returns.
}
