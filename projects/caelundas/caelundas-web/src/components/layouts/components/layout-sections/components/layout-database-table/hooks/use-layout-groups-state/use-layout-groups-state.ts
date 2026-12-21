import { useCallback } from "react";

import { useExpandedGroupChanges } from "./hooks/use-expanded-group-changes/use-expanded-group-changes";
import { useGroupOpening } from "./hooks/use-group-opening/use-group-opening";
import { useGroupsRegistry } from "./hooks/use-groups-registry/use-groups-registry";

import type {
  LayoutGroupsAction,
  LayoutGroupsState,
} from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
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
  const { openGroups, placeGroups, pruneGroups, toggleGroup } = useGroupOpening(
    { keepPickedGroups, toggleExpanded },
  );

  // 🏗 Setup
  // The shared state after a change, the same state when nothing changes, so nothing draws again.
  const reduceLayoutGroups = useCallback(
    (
      state: LayoutGroupsState,
      action: LayoutGroupsAction,
    ): LayoutGroupsState => {
      if (action.type === "collapse-all" || action.type === "expand-all") {
        return setLevelsExpanded(state, action);
      }

      if (action.type === "open") {
        return openGroups(state, action);
      }

      if (action.type === "place") {
        return placeGroups(state, action);
      }

      // The open ids a loaded level still holds are all that stay open, which the link then follows.
      if (action.type === "prune") {
        return pruneGroups(state, action);
      }

      // A layout that arrives keeps which groups are open, and remembers the groups it shows.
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
      placeGroups,
      pruneGroups,
      registerLayoutGroups,
      resetLayoutGroups,
      setLevelsExpanded,
      toggleGroup,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { areSameIds, getCollapseActions, reduceLayoutGroups, toggleExpanded };
}
