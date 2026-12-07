import type {
  PickedGroup,
  TableGroupsState,
} from "../../../components/layouts/table/components/table-groups-provider/table-groups-provider.types";
import type { UsePickedGroupChipsResult } from "./use-picked-group-chips.types";

// 🧩 Hook

/**
 * Lists the groups opened by name that the layout still holds, in the order they were opened.
 */
export function usePickedGroupChips(): UsePickedGroupChipsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { listPickedGroups };
}

// 🔏 Private Functions

/**
 * The groups opened by name that the layout still holds, in the order they were opened.
 */
function listPickedGroups(
  state: Pick<TableGroupsState, "groupIds" | "picked">,
): PickedGroup[] {
  return state.picked.filter((group) => state.groupIds.includes(group.id));
}
