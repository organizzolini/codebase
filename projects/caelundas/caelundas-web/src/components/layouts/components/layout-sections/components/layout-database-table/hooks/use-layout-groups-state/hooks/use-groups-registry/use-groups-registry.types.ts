import type { LayoutGroupsState } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";

// 🏷️ Types

/**
 * The groups a layout hands over.
 */
export interface GroupsData {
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
   * Whether a set holds exactly the ids of a list.
   */
  hasSameMembers: (
    members: ReadonlySet<string>,
    ids: readonly string[],
  ) => boolean;
  /**
   * The state once a layout shows its groups.
   */
  registerLayoutGroups: (
    state: LayoutGroupsState,
    data: Readonly<GroupsData>,
  ) => LayoutGroupsState;
  /**
   * The state after the data changed.
   */
  resetLayoutGroups: (
    state: LayoutGroupsState,
    data: Readonly<GroupsData>,
  ) => LayoutGroupsState;
}
