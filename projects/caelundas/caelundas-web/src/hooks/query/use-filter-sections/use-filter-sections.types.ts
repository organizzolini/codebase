import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../../components/calendar-events/event-query-menu/event-query-menu.types";

// 🏷️ Types

/**
 * Builds the Filter by choices of an event.
 */
export interface UseFilterSectionsResult {
  /**
   * The Filter by choices of an event: its tags and timings, each adding, merging or removing a rule.
   */
  buildFilterSections: (
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ) => EventQuerySections;
  /**
   * Whether a filter takes the tag: one the event carries, the menu offers, and is no number.
   */
  isTagFilterable: (tag: Readonly<EventQueryTag>) => boolean;
  // TODO: Declare what the hook returns.
}
