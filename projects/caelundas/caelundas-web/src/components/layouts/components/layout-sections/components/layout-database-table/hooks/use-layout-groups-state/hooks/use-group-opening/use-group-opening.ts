import { useCallback } from "react";

import { useOpenPlaces } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { isOpenAt } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";

import type {
  LayoutGroupsAction,
  LayoutGroupsState,
} from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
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
  const { setOpenAt, setPlaces } = useOpenPlaces();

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
        picked: keepPickedGroups(state, expanded),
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
  // The state after whole places open or close; the same state when filling finds none to fill.
  const placeGroups = useCallback(
    (
      state: LayoutGroupsState,
      action: Extract<LayoutGroupsAction, { type: "place" }>,
    ): LayoutGroupsState => {
      const expanded = setPlaces(state.expanded, action.places, action);

      return action.isFilling === true && expanded.size === state.expanded.size
        ? state
        : { ...state, expanded, touched: true };
    },
    [setPlaces],
  );
  // The state after a group opens, or closes again if it was open, which the user has touched.
  const toggleGroup = useCallback(
    (
      state: LayoutGroupsState,
      action: Extract<LayoutGroupsAction, { type: "toggle" }>,
    ): LayoutGroupsState => {
      const base = action.base ?? state.expanded;
      const expanded =
        action.place === undefined
          ? toggleExpanded(base, action.id)
          : setOpenAt(
              base,
              `${action.place}${action.id}`,
              !isOpenAt(base, action.place, action.id),
            );

      return {
        ...state,
        expanded,
        picked: keepPickedGroups(state, expanded, action.picked),
        touched: true,
      };
    },
    [keepPickedGroups, setOpenAt, toggleExpanded],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { openGroups, placeGroups, pruneGroups, toggleGroup };
}
