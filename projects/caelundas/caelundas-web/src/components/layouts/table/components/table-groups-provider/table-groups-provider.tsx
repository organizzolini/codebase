import { useMemo, useReducer } from "react";

import { useTableGroupsState } from "../../../../../hooks/skyfield/use-table-groups-state/use-table-groups-state";

import {
  INITIAL_TABLE_GROUPS,
  TableGroupsContext,
} from "./table-groups-provider.constants";

import type { ReactNode } from "react";

// 🔖 Type

/** What the toolbar and the table share the groups and pages of. */
export interface TableGroupsProviderProperties {
  children?: ReactNode;
  className?: string;
}

// 🧩 Component

/**
 * Holds the table's closed groups and pages, so the table and the toolbar's strips agree.
 */
export function TableGroupsProvider(
  properties: Readonly<TableGroupsProviderProperties>,
): ReactNode {
  const { children, className } = properties;

  // 🪝 Hooks
  const { getCollapseActions, reduceTableGroups } = useTableGroupsState();
  const [state, dispatch] = useReducer(reduceTableGroups, INITIAL_TABLE_GROUPS);
  const value = useMemo(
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
      provided: true,
      state,
    }),
    [state, getCollapseActions],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <TableGroupsContext value={value}>
      <div
        className={className}
        data-testid="table-groups-provider"
      >
        {children}
      </div>
    </TableGroupsContext>
  );
}
