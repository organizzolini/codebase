import type { CalendarEventGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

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
    sorts: readonly QuerySortLevel[],
  ) => CalendarEventGroup[];
}
