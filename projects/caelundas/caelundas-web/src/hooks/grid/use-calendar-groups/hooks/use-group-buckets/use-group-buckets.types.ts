import type {
  CalendarGroupBucket,
  CalendarGroupReference,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Gathers the events of each group in tag order.
 */
export interface UseGroupBucketsResult {
  /**
   * Gathers the events of each group, the groups in the order of their tags and the group of events with none last.
   */
  collectBuckets: (
    events: readonly CalendarEventRecord[],
    options: Readonly<{
      grouping: EventGrouping;
      level: number;
      roots: ReadonlyMap<string, number> | undefined;
    }>,
  ) => CalendarGroupBucket[];
  /**
   * Names the group an event falls under; each falls under one, so a cell's counts add up.
   */
  createGroupOf: (
    grouping: EventGrouping,
    roots?: ReadonlyMap<string, number>,
    level?: number,
  ) => (event: CalendarEventRecord) => CalendarGroupReference;
  // TODO: Declare what the hook returns.
}
