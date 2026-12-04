import { useMemo } from "react";

import type {
  PickedGroup,
  TableGroupsAction,
  TableGroupsState,
} from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";
import type { UseGroupLevelsResult } from "./use-group-levels.types";

// 🧩 Hook

/**
 * Opens or closes every group of some levels, keeping the groups picked by name.
 */
export function useGroupLevels(): UseGroupLevelsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The groups opened by name that are still open, with one more when it is open.
     */
    const keepPickedGroups = (
      state: Pick<TableGroupsState, "picked">,
      expanded: ReadonlySet<string>,
      added?: PickedGroup,
    ): readonly PickedGroup[] => {
      const kept = state.picked.filter(
        (group) => expanded.has(group.id) && group.id !== added?.id,
      );

      return added !== undefined && expanded.has(added.id)
        ? [...kept, added]
        : kept;
    };
    /**
     * The state after the groups at some levels are all closed or all opened, the other levels left as they are.
     */
    const setLevelsExpanded = (
      state: TableGroupsState,
      action: Extract<
        TableGroupsAction,
        { type: "collapse-all" | "expand-all" }
      >,
    ): TableGroupsState => {
      const expanded = new Set(action.base ?? state.expanded);

      for (const [index, id] of state.groupIds.entries()) {
        if (action.levels.includes(state.groupLevels[index] ?? -1)) {
          if (action.type === "expand-all") {
            expanded.add(id);
          } else {
            expanded.delete(id);
          }
        }
      }

      return {
        ...state,
        expanded,
        picked: keepPickedGroups(state, expanded),
        touched: true,
      };
    };

    return { keepPickedGroups, setLevelsExpanded };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
