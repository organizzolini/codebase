import type {
  CalendarEventRecord,
  EventFacet,
} from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  GroupSort,
  TagRanks,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseEventCompareResult } from "../use-event-compare/use-event-compare.types";

// 🏷️ Types

/**
 * What useEventSort needs from the hooks beside it.
 */
export interface UseEventSortProperties {
  compareEvents: UseEventCompareResult["compareEvents"];
  isEventSort: UseEventCompareResult["isEventSort"];
  rankEvents: UseEventCompareResult["rankEvents"];
}

/**
 * Sorts a group's events and ranks its tags.
 */
export interface UseEventSortResult {
  /**
   * How tags rank when sorting by a tag: each tag's tree-order place.
   */
  createTagRanks: (facets: readonly EventFacet[]) => TagRanks;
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
