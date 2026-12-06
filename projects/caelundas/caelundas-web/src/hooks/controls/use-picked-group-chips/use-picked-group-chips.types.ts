import type {
  PickedGroup,
  TableGroupsState,
} from "../../../components/layouts/table/components/table-groups-provider/table-groups-provider.types";

// 🏷️ Types

/**
 * What the picked-group chips need to list their groups.
 */
export interface UsePickedGroupChipsResult {
  /**
   * Lists the opened groups the layout still holds, in opening order.
   */
  listPickedGroups: (
    state: Pick<TableGroupsState, "groupIds" | "picked">,
  ) => PickedGroup[];
}
