import type { QuerySortLevel } from "../../../../../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { CalendarEventGroup } from "../../calendar-groups.types";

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
