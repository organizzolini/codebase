import type { TimelineRows } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupSort,
  TagRanks,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Lays the timeline's events out as Gantt rows by a grouping and sort.
 */
export interface UseTimelineRowsResult {
  /**
   * TODO: Document.
   */
  toTimelineRows: (
    events: readonly CalendarEventRecord[],
    grouping: EventGrouping,
    options: Readonly<{
      fields: readonly EventGroupField[];
      ranks?: TagRanks | undefined;
      sort?: readonly GroupSort[] | undefined;
      /**
       * Colors by tag id; absent when colors are off.
       */
      tagColors?: ReadonlyMap<string, string> | undefined;
    }>,
  ) => TimelineRows;
  // TODO: Declare what the hook returns.
}
