import type { CalendarEventGroup } from "../../../../../components/calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { GroupSort } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * What group ordering gives.
 */
export interface UseGroupOrderingResult {
  /**
   * Orders the groups by the aggregate sorts, later ones breaking ties.
   */
  orderByAggregates: (
    groups: CalendarEventGroup[],
    sorts: readonly GroupSort[],
  ) => CalendarEventGroup[];
}
