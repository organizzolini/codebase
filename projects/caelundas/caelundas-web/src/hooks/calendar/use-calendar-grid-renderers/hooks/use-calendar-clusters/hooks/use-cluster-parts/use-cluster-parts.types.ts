import type { UseGroupBlockResult } from "../../../../../../layout/use-group-block/use-group-block.types";
import type { UseWeekEdgesResult } from "../../../../../../layout/use-week-edges/use-week-edges.types";
import type { UseCalendarGroupsResult } from "../../../../../../query-data/use-calendar-groups/use-calendar-groups.types";
import type { UseWeekEventsResult } from "../../../../../../skyfield/use-week-events/use-week-events.types";
import type { UseClusterEventsResult } from "../use-cluster-events/use-cluster-events.types";

// 🏷️ Types

/**
 * What cluster parts gives.
 */
export interface UseClusterPartsResult {
  /**
   * The addEdgeBlocks of useWeekEdges.
   */
  addEdgeBlocks: UseWeekEdgesResult["addEdgeBlocks"];
  /**
   * The clusterEvents of useClusterEvents.
   */
  clusterEvents: UseClusterEventsResult["clusterEvents"];
  /**
   * The createGroupOf of useCalendarGroups.
   */
  createGroupOf: UseCalendarGroupsResult["createGroupOf"];
  /**
   * The getOpenBlockMinutes of useGroupBlock.
   */
  getOpenBlockMinutes: UseGroupBlockResult["getOpenBlockMinutes"];
  /**
   * The isDefaultGrouping of useCalendarGroups.
   */
  isDefaultGrouping: UseCalendarGroupsResult["isDefaultGrouping"];
  /**
   * The toCalendarEvents of useWeekEvents.
   */
  toCalendarEvents: UseWeekEventsResult["toCalendarEvents"];
}
