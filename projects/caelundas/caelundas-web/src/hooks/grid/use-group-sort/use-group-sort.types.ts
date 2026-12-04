import type { CalendarEventGroup } from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type {
  GroupSort,
  TagRanks,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Orders groups and their events by sorts.
 */
export interface UseGroupSortResult {
  /**
   * Orders groups and their events by the sorts as the table does; as they came when none applies.
   */
  sortCalendarGroups: (
    groups: readonly CalendarEventGroup[],
    sorts: readonly GroupSort[] | undefined,
    ranks: TagRanks | undefined,
  ) => CalendarEventGroup[];
  // TODO: Declare what the hook returns.
}
