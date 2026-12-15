import type { LayoutGroupsState } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";

// 🏷️ Types

/**
 * The groups a layout hands over.
 */
export interface GroupsData {
  /**
   * The ids of the first path of groups.
   */
  firstPath: readonly string[];
  /**
   * The ids of every group.
   */
  groupIds: readonly string[];
  /**
   * The level of each group.
   */
  groupLevels: readonly number[];
}

/**
 * What groups registry gives.
 */
export interface UseGroupsRegistryResult {
  /**
   * Whether two lists hold the same ids in the same order.
   */
  areSameIds: (left: readonly string[], right: readonly string[]) => boolean;
  /**
   * The state once a layout shows its groups.
   */
  registerLayoutGroups: (
    state: LayoutGroupsState,
    data: Readonly<GroupsData>,
  ) => LayoutGroupsState;
  /**
   * The state after the table's data changed.
   */
  resetLayoutGroups: (
    state: LayoutGroupsState,
    data: Readonly<GroupsData>,
  ) => LayoutGroupsState;
}
