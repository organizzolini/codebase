import type { CalendarEventGroup } from "../../../../../components/calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { EventSortLevelInput } from "../../../../../graphql/generated/operations";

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
    sorts: readonly EventSortLevelInput[],
  ) => CalendarEventGroup[];
}
