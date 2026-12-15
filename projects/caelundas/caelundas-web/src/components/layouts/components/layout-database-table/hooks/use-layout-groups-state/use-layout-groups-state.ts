import { useCallback } from "react";

import { DEFAULT_PAGE_SIZE } from "../../../../../query-bar/components/page-strip/page-strip.constants";

import { useExpandedGroupChanges } from "./hooks/use-expanded-group-changes/use-expanded-group-changes";
import { useGroupsRegistry } from "./hooks/use-groups-registry/use-groups-registry";

import type {
  LayoutGroupsAction,
  LayoutGroupsState,
} from "../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { UseLayoutGroupsStateResult } from "./use-layout-groups-state.types";

// 🧩 Hook

/**
 * Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
 */
export function useLayoutGroupsState(): UseLayoutGroupsStateResult {
  // 🪝 Hooks
  const { areSameIds, registerLayoutGroups, resetLayoutGroups } =
    useGroupsRegistry();
  const {
    getCollapseActions,
    keepPickedGroups,
    setLevelsExpanded,
    toggleExpanded,
  } = useExpandedGroupChanges();

  // 🏗 Setup
  // The state after a change to which groups are open, or to which groups there are.
  const reduceGroupActions = useCallback(
    (
      state: LayoutGroupsState,
      action: Extract<
        LayoutGroupsAction,
        {
          type:
            | "collapse-all"
            | "expand-all"
            | "open"
            | "register"
            | "reset"
            | "toggle";
        }
      >,
    ): LayoutGroupsState => {
      if (action.type === "collapse-all" || action.type === "expand-all") {
        return setLevelsExpanded(state, action);
      }

      if (action.type === "open") {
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
      }

      // A layout that arrives keeps which groups are open: it opens only the first path of groups no layout has shown yet.
      if (action.type === "register") {
        return registerLayoutGroups(state, action);
      }

      if (action.type === "reset") {
        return resetLayoutGroups(state, action);
      }

      const expanded = toggleExpanded(action.base ?? state.expanded, action.id);

      return {
        ...state,
        expanded,
        picked: keepPickedGroups(state, expanded, action.picked),
        touched: true,
      };
    },
    [
      keepPickedGroups,
      registerLayoutGroups,
      resetLayoutGroups,
      setLevelsExpanded,
      toggleExpanded,
    ],
  );
  // The shared state after a change, the same state when nothing changes, so nothing draws again.
  const reduceLayoutGroups = useCallback(
    (
      state: LayoutGroupsState,
      action: LayoutGroupsAction,
    ): LayoutGroupsState => {
      if (
        action.type === "collapse-all" ||
        action.type === "expand-all" ||
        action.type === "open" ||
        action.type === "register" ||
        action.type === "reset" ||
        action.type === "toggle"
      ) {
        return reduceGroupActions(state, action);
      }

      // A list's own Show more row loads a page of its events more.
      return {
        ...state,
        limits: new Map([
          ...state.limits,
          [action.listId, action.shown + DEFAULT_PAGE_SIZE],
        ]),
      };
    },
    [reduceGroupActions],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { areSameIds, getCollapseActions, reduceLayoutGroups, toggleExpanded };
}
