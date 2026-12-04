import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";

// 🏷️ Types

/**
 * Builds the Group by choices of an event.
 */
export interface UseGroupSectionsResult {
  /**
   * The Group by choices of an event: its tags and periods.
   */
  buildGroupSections: (
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ) => EventQuerySections;
  /**
   * Whether a grouping takes the tag.
   */
  isTagGroupable: (tag: Readonly<EventQueryTag>) => boolean;
  /**
   * A parent tag's split button: every leaf picked.
   */
  splitTag: (
    tag: Readonly<EventQueryTag>,
    ticked: readonly string[],
    apply: (next: string[]) => void,
  ) => EventQueryItem["split"];
  // TODO: Declare what the hook returns.
}
