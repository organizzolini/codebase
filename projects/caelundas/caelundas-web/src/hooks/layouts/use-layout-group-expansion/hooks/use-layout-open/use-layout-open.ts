import { use, useCallback, useMemo, useReducer } from "react";

import { useRowBuilders } from "../../../../query/use-group-query/hooks/use-row-builders/use-row-builders";
import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../use-layout-group-expansion.constants";

import type { UseLayoutOpenResult } from "./use-layout-open.types";

// 🧩 Hook

/**
 * The open groups of a layout: the state shared under one provider, or its own without one, and what drops ids no level holds.
 */
export function useLayoutOpen(): UseLayoutOpenResult {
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
