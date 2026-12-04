import type {
  CalendarEventRecord,
  EventFacet,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupSort,
  GroupSortKey,
  TagRanks,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Ranks and sorts groups and their events.
 */
export interface UseGroupSortingResult {
  /**
   * How tags rank when sorting by a tag: each tag's tree-order place.
   */
  createTagRanks: (facets: readonly EventFacet[]) => TagRanks;
  /**
   * A group's number for a sort key: its event count.
   */
  measureGroup: (key: GroupSortKey, node: EventGroupNode) => number;
  /**
   * The events ordered by the sorts, later ones breaking ties.
   */
  sortGroupEvents: (
    events: readonly CalendarEventRecord[],
    sorts: readonly GroupSort[] | undefined,
    ranks: TagRanks | undefined,
  ) => CalendarEventRecord[];
  /**
   * The events by start, then by the sorts.
   */
  sortListedEvents: (
    events: readonly CalendarEventRecord[],
    sorts: readonly GroupSort[] | undefined,
    ranks: TagRanks | undefined,
  ) => CalendarEventRecord[];
  // TODO: Declare what the hook returns.
}
