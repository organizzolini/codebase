import { use, useCallback, useMemo, useReducer } from "react";

import { useLayoutGroupsState } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state";
import {
  listReadGroups,
  readOpenEntry,
  toGroupId,
} from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";
import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../use-layout-group-expansion.constants";

import type { DrawnPlaces } from "../../../../../calendar-providers/hooks/use-open-query/use-open-query.types";
import type { UseLayoutOpenResult } from "./use-layout-open.types";

// 🧩 Hook

/**
 * A layout's open groups, shared or its own, those to read (a drawn kind of place's too), and what drops ids no level holds.
 */
export function useLayoutOpen(drawn?: DrawnPlaces): UseLayoutOpenResult {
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
      const gone = new Set<string>();

      for (const id of read) {
        if (!kept.includes(id)) {
          gone.add(toGroupId(id));
        }
      }

      // The levels were given the groups to read, so only one of those they left out goes, in every place.
      for (const id of expanded) {
        const { groupId } = readOpenEntry(id);

        if (!gone.has(groupId)) {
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
