import type {
  TableGroupsAction,
  TableGroupsState,
} from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";

// 🏷️ Types

/**
 * Reduces the table's group state: what is registered, expanded and shown.
 */
export interface UseTableGroupsReducerResult {
  /**
   * What can be done to the groups at some levels: close some while one is open, open some while one is closed.
   */
  getCollapseActions: (
    state: Pick<TableGroupsState, "expanded" | "groupIds" | "groupLevels">,
    levels: readonly number[],
  ) => { canCollapse: boolean; canExpand: boolean };
  /**
   * The shared state after a change, the same state when nothing changes, so nothing draws again.
   */
  reduceTableGroups: (
    state: TableGroupsState,
    action: TableGroupsAction,
  ) => TableGroupsState;
  // TODO: Declare what the hook returns.
}
