import { use, useCallback, useMemo, useReducer } from "react";

import { useLayoutGroupsState } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state";
import {
  listReadGroups,
  readOpenEntry,
} from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";
import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../use-layout-group-expansion.constants";

import type { UseLayoutOpenResult } from "./use-layout-open.types";

// 🧩 Hook

/**
 * A layout's open groups, shared or its own, those to read (a drawn kind of place's too), and what drops ids no level holds.
 */
export function useLayoutOpen(
  drawn?: "all-day" | "month",
): UseLayoutOpenResult {
  // 🪝 Hooks
  const { reduceLayoutGroups } = useLayoutGroupsState();
  const shared = use(LayoutGroupsContext);
  const [own, dispatchOwn] = useReducer(
    reduceLayoutGroups,
    INITIAL_LAYOUT_GROUPS,
  );

  // 🏗 Setup
  const { dispatch, state } = shared.provided
    ? shared
    : { dispatch: dispatchOwn, state: own };

  const { expanded, groupIds } = state;
  const read = useMemo(
    () => listReadGroups(expanded, drawn, groupIds),
    [drawn, expanded, groupIds],
  );

  // 💪 Handlers
  const open = useCallback(
    (ids: readonly string[]): void => {
      dispatch({ ids, type: "open" });
    },
    [dispatch],
  );

  const prune = useCallback(
    (kept: string[]): void => {
      const ids: string[] = [];

      // The levels were given the groups to read, so only one of those they left out goes, in every place.
      for (const id of expanded) {
        const { groupId } = readOpenEntry(id);

        if (!read.has(groupId) || kept.includes(groupId)) {
          ids.push(id);
        }
      }

      dispatch({ ids, type: "prune" });
    },
    [dispatch, expanded, read],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { dispatch, open, prune, read, state };
}
