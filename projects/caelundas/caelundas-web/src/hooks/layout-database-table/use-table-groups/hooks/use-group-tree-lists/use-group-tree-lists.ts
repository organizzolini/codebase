import { useCallback } from "react";

import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { UseGroupTreeListsResult } from "./use-group-tree-lists.types";

// 🧩 Hook

/**
 * Lists a tree of groups: its first path, and each group's id and level.
 */
export function useGroupTreeLists(): UseGroupTreeListsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The ids of the first path through the groups: the first group at each level, down its first branch to the first leaf group.
  const listFirstPath = useCallback(
    (groups: readonly EventGroupNode[]): string[] => {
      const path: string[] = [];

      for (let node = groups[0]; node !== undefined; node = node.children[0]) {
        path.push(node.id);
      }

      return path;
    },
    [],
  );

  // Every group's id and level, sorted by id.
  const listGroupEntries = useCallback(
    (groups: readonly EventGroupNode[]): { id: string; level: number }[] => {
      // Levels per id in visit order, so nodes sharing an id each keep an entry.
      const levelsById = new Map<string, number[]>();
      const pending = [...groups];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        levelsById.set(node.id, [
          ...(levelsById.get(node.id) ?? []),
          node.level,
        ]);
        pending.push(...node.children);
      }

      // Loops rather than a comparator or a mapping callback keep the call stacks shallow.
      const entries: { id: string; level: number }[] = [];

      for (const id of [...levelsById.keys()].toSorted()) {
        for (const level of levelsById.get(id) ?? []) {
          entries.push({ id, level });
        }
      }

      return entries;
    },
    [],
  );

  // The id of every group of the tree, at every level, sorted.
  const listGroupIds = useCallback(
    (groups: readonly EventGroupNode[]): string[] => {
      const ids: string[] = [];

      for (const entry of listGroupEntries(groups)) {
        ids.push(entry.id);
      }

      return ids;
    },
    [listGroupEntries],
  );

  // The level of every group of the tree, in the order of their sorted ids.
  const listGroupLevels = useCallback(
    (groups: readonly EventGroupNode[]): number[] => {
      const levels: number[] = [];

      for (const entry of listGroupEntries(groups)) {
        levels.push(entry.level);
      }

      return levels;
    },
    [listGroupEntries],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { listFirstPath, listGroupEntries, listGroupIds, listGroupLevels };
}
