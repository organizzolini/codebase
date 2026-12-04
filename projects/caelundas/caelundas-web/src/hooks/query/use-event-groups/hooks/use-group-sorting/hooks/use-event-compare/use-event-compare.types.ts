import type { CalendarEventRecord } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupSort,
  GroupSortKey,
  TagRanks,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Ranks and compares events by the sort a group asks for.
 */
export interface UseEventCompareResult {
  /**
   * How two events order under a sort: by name, start, end, duration.
   */
  compareEvents: (
    sort: GroupSort,
    pair: readonly [CalendarEventRecord, CalendarEventRecord],
    places: ReadonlyMap<GroupSort, ReadonlyMap<CalendarEventRecord, number>>,
  ) => number;
  /**
   * Whether a key orders the events within a group.
   */
  isEventSort: (key: GroupSortKey) => boolean;
  /**
   * A group's number for a sort key: its event count.
   */
  measureGroup: (key: GroupSortKey, node: EventGroupNode) => number;
  /**
   * Where each event falls when sorted by a tag.
   */
  rankEvents: (
    events: readonly CalendarEventRecord[],
    sort: GroupSort,
    ranks: TagRanks,
  ) => Map<CalendarEventRecord, number>;
  // TODO: Declare what the hook returns.
}
