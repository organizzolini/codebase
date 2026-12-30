import { useCallback } from "react";

import { useOpenPlaces } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";

import type {
  LayoutGroupsAction,
  LayoutGroupsState,
  PickedGroup,
} from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { UseExpandedGroupChangesResult } from "./use-expanded-group-changes.types";

// 🧩 Hook

/**
 * Gives what changes which groups are open: collapse actions, opening or closing facets, toggling and the groups picked by name.
 */
export function useExpandedGroupChanges(): UseExpandedGroupChangesResult {
  // 🪝 Hooks
  const { clearPlaces, findPlaces } = useOpenPlaces();

  // 🏗 Setup
  // What can be done to the groups at some facets: close some while one is open, open some while one is closed.
  const getCollapseActions = useCallback(
    (
      state: Pick<LayoutGroupsState, "expanded" | "groupIds" | "groupLevels">,
      levels: readonly number[],
    ): { canCollapse: boolean; canExpand: boolean } => {
      const { hasClosed, hasOpen } = findPlaces(state.expanded, levels);
      let open = 0;
      let total = 0;

      for (const [index, id] of state.groupIds.entries()) {
        if (levels.includes(state.groupLevels[index] ?? -1)) {
          total += 1;
          open += state.expanded.has(id) ? 1 : 0;
        }
      }

      return {
        canCollapse: hasOpen || open > 0,
        canExpand: hasClosed || open < total,
      };
    },
    [findPlaces],
  );
  // The groups opened by name that are still open, with one more when it is open.
  const keepPickedGroups = useCallback(
    (
      state: Pick<LayoutGroupsState, "picked">,
      expanded: ReadonlySet<string>,
      added?: PickedGroup,
    ): readonly PickedGroup[] => {
      const kept: PickedGroup[] = [];

      // A loop rather than a callback keeps the call stacks shallow.
      for (const group of state.picked) {
        if (expanded.has(group.id) && group.id !== added?.id) {
          kept.push(group);
        }
      }

      return added !== undefined && expanded.has(added.id)
        ? [...kept, added]
        : kept;
    },
    [],
  );
  // The state after the groups at some facets are all closed or all opened, the other facets left as they are.
  const setFacetsExpanded = useCallback(
    (
      state: LayoutGroupsState,
      action: Extract<
        LayoutGroupsAction,
        { type: "collapse-all" | "expand-all" }
      >,
    ): LayoutGroupsState => {
      // What a place chose for itself goes too, or its groups would stay as they were.
      const expanded = clearPlaces(
        action.base ?? state.expanded,
        action.levels,
        action.type === "expand-all",
      );

      for (const [index, id] of state.groupIds.entries()) {
        if (action.levels.includes(state.groupLevels[index] ?? -1)) {
          if (action.type === "expand-all") {
            expanded.add(id);
          } else {
            expanded.delete(id);
          }
        }
      }

      return {
        ...state,
        expanded,
        expansion: nextExpansion(state, action),
        picked: keepPickedGroups(state, expanded),
        touched: true,
      };
    },
    [clearPlaces, keepPickedGroups],
  );
  // The open groups with one more opened, or closed again if it was open.
  const toggleExpanded = useCallback(
    (expanded: ReadonlySet<string>, id: string): Set<string> => {
      const next = new Set(expanded);

      if (!next.delete(id)) {
        next.add(id);
      }

      return next;
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getCollapseActions,
    keepPickedGroups,
    setFacetsExpanded,
    toggleExpanded,
  };
}

// 🔏 Private Functions

/** The last Expand all, with a new serial for another one; a Collapse all takes its facets from it. */
function nextExpansion(
  { expansion }: LayoutGroupsState,
  action: Extract<LayoutGroupsAction, { type: "collapse-all" | "expand-all" }>,
): LayoutGroupsState["expansion"] {
  const serial = expansion?.serial ?? 0;

  if (action.type === "expand-all") {
    return { levels: action.levels, serial: serial + 1 };
  }

  if (expansion === null) {
    return null;
  }

  const levels: number[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const level of expansion.levels) {
    if (!action.levels.includes(level)) {
      levels.push(level);
    }
  }

  return { levels, serial };
}
