import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Lists the ids, levels and first path of the table's groups, and the key that resets them.
 */
export interface UseGroupIdsResult {
  /**
   * The ids of the first path through the groups: the first group at each level, down its first branch to the first leaf group.
   */
  listFirstPath: (groups: readonly EventGroupNode[]) => string[];
  /**
   * The id of every group of the tree, at every level, sorted.
   */
  listGroupIds: (groups: readonly EventGroupNode[]) => string[];
  /**
   * The level of every group of the tree, in the order of their sorted ids.
   */
  listGroupLevels: (groups: readonly EventGroupNode[]) => number[];
  /**
   * The table's data by value, so the pages loaded stay when the same data is made anew.
   */
  toResetKey: (
    data: Readonly<{
      anchor: Date;
      dayCount: number;
      grouping: unknown;
      idsKey: string;
      listed: readonly CalendarEventRecord[];
      sort: unknown;
      timeZone: string;
    }>,
  ) => string;
  // TODO: Declare what the hook returns.
}
