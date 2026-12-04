import { useMemo } from "react";

import type { TableGroupsState } from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";
import type { UseGroupRegistryResult } from "./use-group-registry.types";

// 🧩 Hook

/**
 * Registers and resets the table's groups, and tells when their ids or members changed.
 */
export function useGroupRegistry(): UseGroupRegistryResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether two lists hold the same ids in the same order.
     */
    const areSameIds = (
      left: readonly string[],
      right: readonly string[],
    ): boolean => {
      return (
        left.length === right.length &&
        left.every((id, index) => id === right[index])
      );
    };
    /**
     * Whether a set holds exactly the ids of a list.
     */
    const hasSameMembers = (
      members: ReadonlySet<string>,
      ids: readonly string[],
    ): boolean => {
      return members.size === ids.length && ids.every((id) => members.has(id));
    };
    /**
     * The state once a layout shows its groups: seen ones keep their state, and the first path of unseen ones opens.
     */
    const registerTableGroups = (
      state: TableGroupsState,
      data: Readonly<{
        firstPath: readonly string[];
        groupIds: readonly string[];
        groupLevels: readonly number[];
      }>,
    ): TableGroupsState => {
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
    };
    /**
     * The state after the table's data changed: every list starts over at the first page, and only the first path of groups is open.
     */
    const resetTableGroups = (
      state: TableGroupsState,
      data: Readonly<{
        firstPath: readonly string[];
        groupIds: readonly string[];
        groupLevels: readonly number[];
      }>,
    ): TableGroupsState => {
      if (
        areSameIds(state.groupIds, data.groupIds) &&
        areSameIds(
          state.groupLevels.map(String),
          data.groupLevels.map(String),
        ) &&
        hasSameMembers(state.expanded, data.firstPath) &&
        hasSameMembers(state.seen, data.groupIds) &&
        !state.touched &&
        state.picked.length + state.limits.size === 0 &&
        state.pages === 1
      ) {
        return state;
      }

      return {
        ...state,
        expanded: new Set(data.firstPath),
        groupIds: data.groupIds,
        groupLevels: data.groupLevels,
        limits: new Map(),
        pages: 1,
        picked: [],
        seen: new Set(data.groupIds),
        touched: false,
      };
    };

    return { areSameIds, registerTableGroups, resetTableGroups };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
