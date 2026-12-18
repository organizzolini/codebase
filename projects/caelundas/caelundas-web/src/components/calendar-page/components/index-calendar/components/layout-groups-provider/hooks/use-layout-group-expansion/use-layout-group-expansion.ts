import { use, useMemo, useReducer } from "react";

import { useLayoutGroupsState } from "../../../../../../../layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state";

import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "./use-layout-group-expansion.constants";

import type { UseLayoutGroupExpansionResult } from "./use-layout-group-expansion.types";

// 🧩 Hook

/**
 * Gives the page's shared open and loaded groups with what changes them, seeded from the link; a layout's own state without a provider.
 */
export function useLayoutGroupExpansion(
  initialOpen: readonly string[] = [],
): UseLayoutGroupExpansionResult {
  // 🪝 Hooks
  const { getCollapseActions, reduceLayoutGroups } = useLayoutGroupsState();
  const shared = use(LayoutGroupsContext);
  const [state, dispatch] = useReducer(
    reduceLayoutGroups,
    initialOpen,
    (open) => ({ ...INITIAL_LAYOUT_GROUPS, expanded: new Set(open) }),
  );

  // 🏗 Setup
  const own = useMemo(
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

  const groups = shared.provided ? shared : own;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groups };
}
