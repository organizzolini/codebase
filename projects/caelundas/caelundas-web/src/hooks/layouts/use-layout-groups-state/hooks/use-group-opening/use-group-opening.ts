import { useCallback } from "react";

import type {
  LayoutGroupsAction,
  LayoutGroupsState,
} from "../../../use-layout-group-expansion/use-layout-group-expansion.types";
import type {
  UseGroupOpeningOptions,
  UseGroupOpeningResult,
} from "./use-group-opening.types";

// 🧩 Hook

/**
 * Gives the changes the user makes to which groups are open: opening some, pruning to those a level still holds, and toggling one.
 */
export function useGroupOpening(
  options: Readonly<UseGroupOpeningOptions>,
): UseGroupOpeningResult {
  const { keepPickedGroups, toggleExpanded } = options;

  // 🪝 Hooks

  // 🏗 Setup
  // The state after some groups open, which the user has touched.
  const openGroups = useCallback(
    (
      state: LayoutGroupsState,
      action: Extract<LayoutGroupsAction, { type: "open" }>,
    ): LayoutGroupsState => {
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
    },
    [keepPickedGroups],
  );
  // The state with only the open ids a loaded level still holds; the same state when none goes.
  const pruneGroups = useCallback(
    (
      state: LayoutGroupsState,
      action: Extract<LayoutGroupsAction, { type: "prune" }>,
    ): LayoutGroupsState => {
      // A loop rather than a callback keeps the call stacks shallow.
      let isSame = state.expanded.size === action.ids.length;

      for (const id of action.ids) {
        isSame &&= state.expanded.has(id);
      }

      if (isSame) {
        return state;
      }

      const expanded = new Set(action.ids);

      return {
        ...state,
        expanded,
        picked: keepPickedGroups(state, expanded),
        touched: true,
      };
    },
    [keepPickedGroups],
  );
  // The state after a group opens, or closes again if it was open, which the user has touched.
  const toggleGroup = useCallback(
    (
      state: LayoutGroupsState,
      action: Extract<LayoutGroupsAction, { type: "toggle" }>,
    ): LayoutGroupsState => {
      const expanded = toggleExpanded(action.base ?? state.expanded, action.id);

      return {
        ...state,
        expanded,
        picked: keepPickedGroups(state, expanded, action.picked),
        touched: true,
      };
    },
    [keepPickedGroups, toggleExpanded],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { openGroups, pruneGroups, toggleGroup };
}
