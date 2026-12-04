import type {
  PickedGroup,
  TableGroupsAction,
  TableGroupsState,
} from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";

// 🏷️ Types

/**
 * Opens or closes every group of some levels, keeping the groups picked by name.
 */
export interface UseGroupLevelsResult {
  /**
   * The groups opened by name that are still open, with one more when it is open.
   */
  keepPickedGroups: (
    state: Pick<TableGroupsState, "picked">,
    expanded: ReadonlySet<string>,
    added?: PickedGroup,
  ) => readonly PickedGroup[];
  /**
   * The state after the groups at some levels are all closed or all opened, the other levels left as they are.
   */
  setLevelsExpanded: (
    state: TableGroupsState,
    action: Extract<TableGroupsAction, { type: "collapse-all" | "expand-all" }>,
  ) => TableGroupsState;
  // TODO: Declare what the hook returns.
}
