import type { GroupOrder } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { UseBuildEventGroupsResult } from "./hooks/use-build-event-groups/use-build-event-groups.types";

// 🏷️ Types

/**
 * What the group tree gives beyond building it.
 */
export interface UseEventGroupTreeResult {
  /**
   * Groups events into a tree, a level each.
   */
  buildEventGroups: UseBuildEventGroupsResult["buildEventGroups"];
  /**
   * Orders each level of a group tree by the API's order.
   */
  orderEventGroups: (
    nodes: EventGroupNode[],
    order: null | readonly GroupOrder[] | undefined,
  ) => EventGroupNode[];
}
