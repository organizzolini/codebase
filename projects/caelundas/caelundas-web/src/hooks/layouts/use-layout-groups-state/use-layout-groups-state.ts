import { useCallback } from "react";

import { DEFAULT_PAGE_SIZE } from "../../../components/querying/query-bar/components/page-strip/page-strip.constants";

import { useExpandedGroupChanges } from "./hooks/use-expanded-group-changes/use-expanded-group-changes";
import { useGroupOpening } from "./hooks/use-group-opening/use-group-opening";
import { useGroupsRegistry } from "./hooks/use-groups-registry/use-groups-registry";

import type {
  LayoutGroupsAction,
  LayoutGroupsState,
} from "../use-layout-group-expansion/use-layout-group-expansion.types";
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
  const { openGroups, pruneGroups, toggleGroup } = useGroupOpening({
    keepPickedGroups,
    toggleExpanded,
  });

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
            | "prune"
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
        return openGroups(state, action);
      }

      // The open ids a loaded level still holds are all that stay open, which the link then follows.
      if (action.type === "prune") {
        return pruneGroups(state, action);
      }

      // A layout that arrives keeps which groups are open: it opens only the first path of groups no layout has shown yet.
      if (action.type === "register") {
        return registerLayoutGroups(state, action);
      }

      if (action.type === "reset") {
        return resetLayoutGroups(state, action);
      }

      return toggleGroup(state, action);
    },
    [
      openGroups,
      pruneGroups,
      registerLayoutGroups,
      resetLayoutGroups,
      setLevelsExpanded,
      toggleGroup,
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
        action.type === "prune" ||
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
