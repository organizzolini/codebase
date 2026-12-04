import type {
  CalendarEventGroup,
  CalendarGroupReference,
  CalendarGroupSort,
} from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type {
  CalendarEventRecord,
  EventFacet,
} from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Splits events into groups by a grouping.
 */
export interface UseCalendarGroupsResult {
  /**
   * Names the group an event falls under; each falls under one, so a cell's counts add up.
   */
  createGroupOf: (
    grouping: EventGrouping,
    roots?: ReadonlyMap<string, number>,
    level?: number,
  ) => (event: CalendarEventRecord) => CalendarGroupReference;
  /**
   * Each tag root's place in the order the API lists them, those that group by default ahead of the rest.
   */
  getRootOrder: (facets: readonly EventFacet[]) => Map<string, number>;
  /**
   * Splits events into groups of the first grouping level, in tag order, the group with no key last.
   */
  groupCalendarEvents: (
    events: readonly CalendarEventRecord[],
    options: Readonly<
      Partial<CalendarGroupSort> & {
        colors?: ReadonlyMap<string, string> | undefined;
        grouping: EventGrouping;
        level?: number;
      }
    >,
  ) => CalendarEventGroup[];
  // TODO: Declare what the hook returns.
}
