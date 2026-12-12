import { useMemo, useReducer } from "react";

import { INITIAL_TABLE_GROUPS } from "../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.constants";
import { useTableGroupsState } from "../../layout-database/use-table-groups-state/use-table-groups-state";

import type { UseLayoutGroupExpansionResult } from "./use-layout-group-expansion.types";

// 🧩 Hook

/**
 * Holds which groups are open and how far each list has loaded, with what to do to them: one state for every layout to share.
 */
export function useLayoutGroupExpansion(): UseLayoutGroupExpansionResult {
  // 🪝 Hooks
  const { getCollapseActions, reduceTableGroups } = useTableGroupsState();
  const [state, dispatch] = useReducer(reduceTableGroups, INITIAL_TABLE_GROUPS);

  // 🏗 Setup
  const groups = useMemo(
    () => ({
      canCollapse: (levels: readonly number[], base?: ReadonlySet<string>) =>
        getCollapseActions(
          { ...state, expanded: base ?? state.expanded },
          levels,
        ).canCollapse,
      canExpand: (levels: readonly number[], base?: ReadonlySet<string>) =>
        getCollapseActions(
          { ...state, expanded: base ?? state.expanded },
          levels,
        ).canExpand,
      collapseAll: (levels: readonly number[], base?: ReadonlySet<string>) => {
        dispatch({ base, levels, type: "collapse-all" });
      },
      dispatch,
      expandAll: (levels: readonly number[], base?: ReadonlySet<string>) => {
        dispatch({ base, levels, type: "expand-all" });
      },
      provided: true as const,
      state,
    }),
    [state, getCollapseActions],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groups };
}
