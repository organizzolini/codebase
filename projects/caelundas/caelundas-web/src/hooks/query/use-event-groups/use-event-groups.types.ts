import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  EventGrouping,
  EventGroupNode,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupSort,
  TagRanks,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Builds the tree of event groups and sorts it.
 */
export interface UseEventGroupsResult {
  /**
   * Groups events into a tree, one level per grouping.
   */
  buildEventGroups: (
    events: readonly CalendarEventRecord[],
    grouping: EventGrouping,
    fields: readonly EventGroupField[],
  ) => EventGroupNode[];
  /**
   * Orders every level of a group tree by sorts, the first first.
   */
  sortEventGroups: (
    nodes: EventGroupNode[],
    sorts: readonly GroupSort[] | undefined,
    ranks?: TagRanks,
  ) => EventGroupNode[];
  // TODO: Declare what the hook returns.
}
