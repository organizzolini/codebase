import { use, useCallback, useMemo, useReducer } from "react";

import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.constants";
import { useRowBuilders } from "../use-row-builders/use-row-builders";

import type { UseTableOpenResult } from "./use-table-open.types";

// 🧩 Hook

/**
 * The open groups of the table: the state shared with the other layouts under one provider, or its own without one, and what drops the ids a loaded level lacks.
 */
export function useTableOpen(): UseTableOpenResult {
  // 🪝 Hooks
  const { reduceLayoutGroups } = useRowBuilders();
  const shared = use(LayoutGroupsContext);
  const [own, dispatchOwn] = useReducer(
    reduceLayoutGroups,
    INITIAL_LAYOUT_GROUPS,
  );

  // 🏗 Setup
  const { dispatch, state } = shared.provided
    ? shared
    : { dispatch: dispatchOwn, state: own };

  // 💪 Handlers
  const open = useCallback(
    (ids: readonly string[]): void => {
      dispatch({ ids, type: "open" });
    },
    [dispatch],
  );

  const prune = useCallback(
    (ids: string[]): void => {
      dispatch({ ids, type: "prune" });
    },
    [dispatch],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return useMemo(
    () => ({ dispatch, open, prune, state }),
    [dispatch, open, prune, state],
  );
}
