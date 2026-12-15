import { use, useCallback, useMemo, useReducer } from "react";

import { useLayoutGroupsState } from "../../../../../layouts/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state";
import {
  listReadGroups,
  readOpenEntry,
} from "../../../../../query-bar/components/query-data/components/data-search/components/open-places/open-places.utilities";
import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../use-layout-group-expansion.constants";

import type { UseLayoutOpenResult } from "./use-layout-open.types";

// 🧩 Hook

/**
 * A layout's open groups, shared or its own, those to read (the days' too when asked), and what drops ids no level holds.
 */
export function useLayoutOpen(hasDays = false): UseLayoutOpenResult {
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

  const { expanded } = state;
  const read = useMemo(
    () => listReadGroups(expanded, hasDays),
    [expanded, hasDays],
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
  return useMemo(
    () => ({ dispatch, open, prune, read, state }),
    [dispatch, open, prune, read, state],
  );
}
