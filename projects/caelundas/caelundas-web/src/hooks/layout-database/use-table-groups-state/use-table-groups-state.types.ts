import type {
  TableGroupsAction,
  TableGroupsState,
} from "../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.types";

// 🏷️ Types

/**
 * What table groups state gives.
 */
export interface UseTableGroupsStateResult {
  /**
   * Whether two lists hold the same ids in the same order.
   */
  areSameIds: (left: readonly string[], right: readonly string[]) => boolean;
  /**
   * What can be done to the groups at some levels: close.
   */
  getCollapseActions: (
    state: Pick<TableGroupsState, "expanded" | "groupIds" | "groupLevels">,
    levels: readonly number[],
  ) => { canCollapse: boolean; canExpand: boolean };
  /**
   * The shared state after a change, the same state when nothing.
   */
  reduceTableGroups: (
    state: TableGroupsState,
    action: TableGroupsAction,
  ) => TableGroupsState;
  /**
   * The open groups with one more opened, or closed again.
   */
  toggleExpanded: (expanded: ReadonlySet<string>, id: string) => Set<string>;
}
