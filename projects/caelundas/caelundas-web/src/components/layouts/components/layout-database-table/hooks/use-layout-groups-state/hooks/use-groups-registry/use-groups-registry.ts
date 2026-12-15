import { useCallback } from "react";

import type { LayoutGroupsState } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type {
  GroupsData,
  UseGroupsRegistryResult,
} from "./use-groups-registry.types";

// 🧩 Hook

/**
 * Gives the state once a layout shows its groups or the table's data changes, and compares id lists.
 */
export function useGroupsRegistry(): UseGroupsRegistryResult {
  // 🪝 Hooks

  // 🏗 Setup
  // Whether two lists hold the same ids in the same order.
  const areSameIds = useCallback(
    (left: readonly string[], right: readonly string[]): boolean => {
      if (left.length !== right.length) {
        return false;
      }

      // A loop rather than a callback keeps the call stacks shallow.
      for (const [index, id] of left.entries()) {
        if (id !== right[index]) {
          return false;
        }
      }

      return true;
    },
    [],
  );
  // Whether a set holds exactly the ids of a list.
  const hasSameMembers = useCallback(
    (members: ReadonlySet<string>, ids: readonly string[]): boolean => {
      if (members.size !== ids.length) {
        return false;
      }

      // A loop rather than a callback keeps the call stacks shallow.
      for (const id of ids) {
        if (!members.has(id)) {
          return false;
        }
      }

      return true;
    },
    [],
  );
  // The state once a layout shows its groups: seen ones keep their state, and the first path of unseen ones opens.
  const registerLayoutGroups = useCallback(
    (
      state: LayoutGroupsState,
      data: Readonly<GroupsData>,
    ): LayoutGroupsState => {
      const expanded = new Set(state.expanded);
      const seen = new Set(state.seen);

      for (const id of data.firstPath) {
        if (!seen.has(id)) {
          expanded.add(id);
        }
      }

      for (const id of data.groupIds) {
        seen.add(id);
      }

      if (
        areSameIds(state.groupIds, data.groupIds) &&
        areSameIds(
          state.groupLevels.map(String),
          data.groupLevels.map(String),
        ) &&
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
    },
    [areSameIds],
  );
  // The state after the table's data changed: every list starts over at the first page, and only the first path of groups is open.
  const resetLayoutGroups = useCallback(
    (
      state: LayoutGroupsState,
      data: Readonly<GroupsData>,
    ): LayoutGroupsState => {
      if (
        areSameIds(state.groupIds, data.groupIds) &&
        areSameIds(
          state.groupLevels.map(String),
          data.groupLevels.map(String),
        ) &&
        hasSameMembers(state.expanded, data.firstPath) &&
        hasSameMembers(state.seen, data.groupIds) &&
        !state.touched &&
        state.picked.length + state.limits.size === 0
      ) {
        return state;
      }

      return {
        ...state,
        expanded: new Set(data.firstPath),
        groupIds: data.groupIds,
        groupLevels: data.groupLevels,
        limits: new Map(),
        picked: [],
        seen: new Set(data.groupIds),
        touched: false,
      };
    },
    [areSameIds, hasSameMembers],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { areSameIds, registerLayoutGroups, resetLayoutGroups };
}
