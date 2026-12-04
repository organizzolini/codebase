import { useMemo } from "react";

import type {
  PickedGroup,
  TableGroupsState,
} from "../../../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";
import type { UsePickedGroupsResult } from "./use-picked-groups.types";

// 🧩 Hook

/**
 * Lists the groups a level picks, as chips.
 */
export function usePickedGroups(): UsePickedGroupsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The groups opened by name that the layout still holds.
     */
    const listPickedGroups = (
      state: Pick<TableGroupsState, "groupIds" | "picked">,
    ): PickedGroup[] => {
      return state.picked.filter((group) => state.groupIds.includes(group.id));
    };

    return { listPickedGroups };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
