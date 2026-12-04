import type {
  PickedGroup,
  TableGroupsState,
} from "../../../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";

// 🏷️ Types

/**
 * Lists the groups a level picks, as chips.
 */
export interface UsePickedGroupsResult {
  /**
   * The groups opened by name that the layout still holds.
   */
  listPickedGroups: (
    state: Pick<TableGroupsState, "groupIds" | "picked">,
  ) => PickedGroup[];
  // TODO: Declare what the hook returns.
}
