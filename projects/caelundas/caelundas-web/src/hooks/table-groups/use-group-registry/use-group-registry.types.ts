import type { TableGroupsState } from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";

// 🏷️ Types

/**
 * Registers and resets the table's groups, and tells when their ids or members changed.
 */
export interface UseGroupRegistryResult {
  /**
   * Whether two lists hold the same ids in the same order.
   */
  areSameIds: (left: readonly string[], right: readonly string[]) => boolean;
  /**
   * The state once a layout shows its groups: seen ones keep their state, and the first path of unseen ones opens.
   */
  registerTableGroups: (
    state: TableGroupsState,
    data: Readonly<{
      firstPath: readonly string[];
      groupIds: readonly string[];
      groupLevels: readonly number[];
    }>,
  ) => TableGroupsState;
  /**
   * The state after the table's data changed: every list starts over at the first page, and only the first path of groups is open.
   */
  resetTableGroups: (
    state: TableGroupsState,
    data: Readonly<{
      firstPath: readonly string[];
      groupIds: readonly string[];
      groupLevels: readonly number[];
    }>,
  ) => TableGroupsState;
  // TODO: Declare what the hook returns.
}
