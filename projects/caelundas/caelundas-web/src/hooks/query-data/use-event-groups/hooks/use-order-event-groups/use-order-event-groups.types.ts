import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupOrder } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What ordering a group tree gives.
 */
export interface UseOrderEventGroupsResult {
  /**
   * Orders each level of a group tree by the API's order.
   */
  orderEventGroups: (
    nodes: EventGroupNode[],
    order: null | readonly GroupOrder[] | undefined,
  ) => EventGroupNode[];
}
