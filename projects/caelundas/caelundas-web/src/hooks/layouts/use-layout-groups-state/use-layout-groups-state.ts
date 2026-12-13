import { DEFAULT_PAGE_SIZE } from "../../../components/querying/query-bar/components/page-strip/page-strip.constants";

import type {
  LayoutGroupsAction,
  LayoutGroupsState,
  PickedGroup,
} from "../use-layout-group-expansion/use-layout-group-expansion.types";
import type { UseLayoutGroupsStateResult } from "./use-layout-groups-state.types";

// 🧩 Hook

/**
 * Reduces the shared group state: toggles, collapse actions and id comparison, unchanged when nothing changes.
 */
export function useLayoutGroupsState(): UseLayoutGroupsStateResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The shared state after a change, the same state when nothing changes, so nothing draws again.
   */
  function reduceLayoutGroups(
    state: LayoutGroupsState,
    action: LayoutGroupsAction,
  ): LayoutGroupsState {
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
  }

  /**
   * The state after a change to which groups are open, or to which groups there are.
   */
  function reduceGroupActions(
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
  ): LayoutGroupsState {
    if (action.type === "collapse-all" || action.type === "expand-all") {
      return setLevelsExpanded(state, action);
    }

    if (action.type === "open") {
      return openLayoutGroups(state, action);
    }

    if (action.type === "prune") {
      return pruneLayoutGroups(state, action);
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
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { areSameIds, getCollapseActions, reduceLayoutGroups, toggleExpanded };
}

// 🔏 Private Functions

/**
 * Whether two lists hold the same ids in the same order.
 */
function areSameIds(
  left: readonly string[],
  right: readonly string[],
): boolean {
  return (
    left.length === right.length &&
    left.every((id, index) => id === right[index])
  );
}

/**
 * What can be done to the groups at some levels: close some while one is open, open some while one is closed.
 */
function getCollapseActions(
  state: Pick<LayoutGroupsState, "expanded" | "groupIds" | "groupLevels">,
  levels: readonly number[],
): { canCollapse: boolean; canExpand: boolean } {
  let open = 0;
  let total = 0;

  for (const [index, id] of state.groupIds.entries()) {
    if (levels.includes(state.groupLevels[index] ?? -1)) {
      total += 1;
      open += state.expanded.has(id) ? 1 : 0;
    }
  }

  return { canCollapse: open > 0, canExpand: open < total };
}

/**
 * Whether a set holds exactly the ids of a list.
 */
function hasSameMembers(
  members: ReadonlySet<string>,
  ids: readonly string[],
): boolean {
  return members.size === ids.length && ids.every((id) => members.has(id));
}

/**
 * The groups opened by name that are still open, with one more when it is open.
 */
function keepPickedGroups(
  state: Pick<LayoutGroupsState, "picked">,
  expanded: ReadonlySet<string>,
  added?: PickedGroup,
): readonly PickedGroup[] {
  const kept = state.picked.filter(
    (group) => expanded.has(group.id) && group.id !== added?.id,
  );

  return added !== undefined && expanded.has(added.id)
    ? [...kept, added]
    : kept;
}

/**
 * The last Expand all, with a new serial when this action is another one.
 */
function nextExpansion(
  state: LayoutGroupsState,
  action: Extract<LayoutGroupsAction, { type: "collapse-all" | "expand-all" }>,
): LayoutGroupsState["expansion"] {
  return action.type === "expand-all"
    ? { levels: action.levels, serial: (state.expansion?.serial ?? 0) + 1 }
    : state.expansion;
}

/**
 * The state after some groups open, which the user has touched.
 */
function openLayoutGroups(
  state: LayoutGroupsState,
  action: Extract<LayoutGroupsAction, { type: "open" }>,
): LayoutGroupsState {
  const expanded = new Set([...(action.base ?? state.expanded), ...action.ids]);

  return {
    ...state,
    expanded,
    picked: keepPickedGroups(state, expanded, action.picked),
    touched: true,
  };
}

/**
 * The state with only the open ids a loaded level still holds, which the link then follows; the same state when none goes.
 */
function pruneLayoutGroups(
  state: LayoutGroupsState,
  action: Extract<LayoutGroupsAction, { type: "prune" }>,
): LayoutGroupsState {
  if (hasSameMembers(state.expanded, action.ids)) {
    return state;
  }

  const expanded = new Set(action.ids);

  return {
    ...state,
    expanded,
    picked: keepPickedGroups(state, expanded),
    touched: true,
  };
}

/**
 * The state once a layout shows its groups: which are open keeps as it was, and the groups seen are remembered.
 */
function registerLayoutGroups(
  state: LayoutGroupsState,
  data: Readonly<{
    groupIds: readonly string[];
    groupLevels: readonly number[];
  }>,
): LayoutGroupsState {
  const expanded = state.expanded;
  const seen = new Set(state.seen);

  for (const id of data.groupIds) {
    seen.add(id);
  }

  if (
    areSameIds(state.groupIds, data.groupIds) &&
    areSameIds(state.groupLevels.map(String), data.groupLevels.map(String)) &&
    expanded.size === state.expanded.size &&
    seen.size === state.seen.size
  ) {
    return state;
  }

  return {
    ...state,
    expanded,
    groupIds: data.groupIds,
    groupLevels: data.groupLevels,
    seen,
  };
}

/**
 * The state after the table's data changed: every list starts over at the first page, and the open groups stay open, the link's too, as only pruning drops them.
 */
function resetLayoutGroups(
  state: LayoutGroupsState,
  data: Readonly<{
    groupIds: readonly string[];
    groupLevels: readonly number[];
  }>,
): LayoutGroupsState {
  if (
    areSameIds(state.groupIds, data.groupIds) &&
    areSameIds(state.groupLevels.map(String), data.groupLevels.map(String)) &&
    hasSameMembers(state.seen, data.groupIds) &&
    !state.touched &&
    state.picked.length + state.limits.size === 0
  ) {
    return state;
  }

  return {
    ...state,
    groupIds: data.groupIds,
    groupLevels: data.groupLevels,
    limits: new Map(),
    picked: [],
    seen: new Set(data.groupIds),
    touched: false,
  };
}

/**
 * The state after the groups at some levels are all closed or all opened, the other levels left as they are.
 */
function setLevelsExpanded(
  state: LayoutGroupsState,
  action: Extract<LayoutGroupsAction, { type: "collapse-all" | "expand-all" }>,
): LayoutGroupsState {
  const expanded = new Set(action.base ?? state.expanded);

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
}

/**
 * The open groups with one more opened, or closed again if it was open.
 */
function toggleExpanded(
  expanded: ReadonlySet<string>,
  id: string,
): Set<string> {
  const next = new Set(expanded);

  if (!next.delete(id)) {
    next.add(id);
  }

  return next;
}
