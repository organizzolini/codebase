import { useCallback, useMemo } from "react";

import type { LayoutGroupsAction } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { UseCollapsedGroupsResult } from "./use-collapsed-groups.types";
import type { Dispatch } from "react";

// 🧩 Hook

/**
 * Gives the group rows that are closed, and the handler that toggles the ones the Gantt reports changed.
 */
export function useCollapsedGroups(
  groupIds: readonly string[],
  expanded: ReadonlySet<string>,
  dispatch: Dispatch<LayoutGroupsAction>,
): UseCollapsedGroupsResult {
  // 🪝 Hooks

  // 🏗 Setup
  const collapsedGroups = useMemo(() => {
    const closed: string[] = [];

    // A loop rather than a filtering callback keeps the call stacks shallow.
    for (const id of groupIds) {
      if (!expanded.has(id)) {
        closed.push(id);
      }
    }

    return closed;
  }, [expanded, groupIds]);

  // 💪 Handlers
  const toggle = useCallback(
    (id: string) => {
      dispatch({ id, type: "toggle" });
    },
    [dispatch],
  );
  const onCollapsedGroupsChange = useCallback(
    (ids: string[]) => {
      const reported = new Set(ids);
      const before = new Set(collapsedGroups);

      // The ids in one list and not the other are the rows the Gantt toggled.
      for (const id of collapsedGroups) {
        if (!reported.has(id)) {
          toggle(id);
        }
      }

      for (const id of ids) {
        if (!before.has(id)) {
          toggle(id);
        }
      }
    },
    [collapsedGroups, toggle],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { collapsedGroups, onCollapsedGroupsChange, toggle };
}
