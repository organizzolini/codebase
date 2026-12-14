import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * What group tree lists gives.
 */
export interface UseGroupTreeListsResult {
  /**
   * The ids of the first path through the groups, top down.
   */
  listFirstPath: (groups: readonly EventGroupNode[]) => string[];
  /**
   * Every group's id and level, sorted by id.
   */
  listGroupEntries: (
    groups: readonly EventGroupNode[],
  ) => { id: string; level: number }[];
  /**
   * The id of every group of the tree, at every level.
   */
  listGroupIds: (groups: readonly EventGroupNode[]) => string[];
  /**
   * The level of every group, in the order of their ids.
   */
  listGroupLevels: (groups: readonly EventGroupNode[]) => number[];
}
