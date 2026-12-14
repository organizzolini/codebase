import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupOrder } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What page groups gives.
 */
export interface UsePageGroupsResult {
  /**
   * Every group the API listed, by id, with its count.
   */
  indexListedCounts: (
    listed: readonly GroupOrder[],
  ) => Map<string, number | undefined>;
  /**
   * The groups the API listed on the page.
   */
  keepListedGroups: (
    groups: readonly EventGroupNode[],
    listed: null | readonly GroupOrder[] | undefined,
  ) => EventGroupNode[];
}
