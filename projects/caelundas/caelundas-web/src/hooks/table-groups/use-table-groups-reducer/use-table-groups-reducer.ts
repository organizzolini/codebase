import { useMemo } from "react";

import { useTableNavigation } from "../../table/use-table-navigation/use-table-navigation";
import { useGroupLevels } from "../use-group-levels/use-group-levels";
import { useGroupPages } from "../use-group-pages/use-group-pages";
import { useGroupRegistry } from "../use-group-registry/use-group-registry";

import type {
  TableGroupsAction,
  TableGroupsState,
} from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";
import type { UseTableGroupsReducerResult } from "./use-table-groups-reducer.types";

// 🧩 Hook

/**
 * Reduces the table's group state: what is registered, expanded and shown.
 */
export function useTableGroupsReducer(): UseTableGroupsReducerResult {
  // 🪝 Hooks
  const { keepPickedGroups, setLevelsExpanded } = useGroupLevels();
  const { reducePageActions } = useGroupPages();
  const { registerTableGroups, resetTableGroups } = useGroupRegistry();
  const { toggleExpanded } = useTableNavigation();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What can be done to the groups at some levels: close some while one is open, open some while one is closed.
     */
    const getCollapseActions = (
      state: Pick<TableGroupsState, "expanded" | "groupIds" | "groupLevels">,
      levels: readonly number[],
    ): { canCollapse: boolean; canExpand: boolean } => {
      let open = 0;
      let total = 0;

      for (const [index, id] of state.groupIds.entries()) {
        if (levels.includes(state.groupLevels[index] ?? -1)) {
          total += 1;
          open += state.expanded.has(id) ? 1 : 0;
        }
      }

      return { canCollapse: open > 0, canExpand: open < total };
    };
    /**
     * The state after a change to which groups are open, or to which groups there are.
     */
    const reduceGroupActions = (
      state: TableGroupsState,
      action: Extract<
        TableGroupsAction,
        {
          type:
            | "collapse-all"
            | "expand-all"
            | "open"
            | "register"
            | "reset"
            | "toggle";
        }
      >,
    ): TableGroupsState => {
      if (action.type === "collapse-all" || action.type === "expand-all") {
        return setLevelsExpanded(state, action);
      }

      if (action.type === "open") {
        const expanded = new Set([
          ...(action.base ?? state.expanded),
          ...action.ids,
        ]);

        return {
          ...state,
          expanded,
          picked: keepPickedGroups(state, expanded, action.picked),
          touched: true,
        };
      }

      // A layout that arrives keeps which groups are open: it opens only the first path of groups no layout has shown yet.
      if (action.type === "register") {
        return registerTableGroups(state, action);
      }

      if (action.type === "reset") {
        return resetTableGroups(state, action);
      }

      const expanded = toggleExpanded(action.base ?? state.expanded, action.id);

      return {
        ...state,
        expanded,
        picked: keepPickedGroups(state, expanded, action.picked),
        touched: true,
      };
    };
    /**
     * The shared state after a change, the same state when nothing changes, so nothing draws again.
     */
    const reduceTableGroups = (
      state: TableGroupsState,
      action: TableGroupsAction,
    ): TableGroupsState => {
      if (
        action.type === "collapse-all" ||
        action.type === "expand-all" ||
        action.type === "open" ||
        action.type === "register" ||
        action.type === "reset" ||
        action.type === "toggle"
      ) {
        return reduceGroupActions(state, action);
      }

      return reducePageActions(state, action);
    };

    return { getCollapseActions, reduceTableGroups };
  }, [
    keepPickedGroups,
    setLevelsExpanded,
    reducePageActions,
    registerTableGroups,
    resetTableGroups,
    toggleExpanded,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
