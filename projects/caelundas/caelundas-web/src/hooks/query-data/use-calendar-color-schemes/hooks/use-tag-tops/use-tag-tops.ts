import { useCallback } from "react";

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TagNode } from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseTagTopsResult } from "./use-tag-tops.types";

// 🧩 Hook

/**
 * Gives the picker of the tags a level gives a palette color.
 */
export function useTagTops(): UseTagTopsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The ids of the tags directly beneath a tag.
   */
  const findChildIds = useCallback(
    (nodes: readonly TagNode[], id: string): Set<string> => {
      const ids = new Set<string>();
      // A loop rather than recursion keeps the stack flat however deep the tags go; a tag's children are taken in order.
      const pending = nodes.toReversed();

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        for (const child of node.id === id ? node.children : []) {
          ids.add(child.id);
        }

        pending.push(...node.children.toReversed());
      }

      return ids;
    },
    [],
  );

  /**
   * The tags a depth beneath the root holds.
   */
  const pickTopsAtDepth = useCallback(
    (
      depth: number,
      tree: Readonly<{ depths: readonly number[]; field: EventGroupField }>,
    ): Set<string> => {
      const tops = new Set<string>();

      for (const [index, option] of tree.field.options.entries()) {
        if (tree.depths[index] === depth - 1) {
          tops.add(option.value);
        }
      }

      return tops;
    },
    [],
  );

  /**
   * The tags a level gives a palette color: those it picks, else the children of its parent, else those at its depth.
   */
  const pickTops = useCallback(
    (
      level: EventGroupLevelInput,
      tree: Readonly<{
        depths: readonly number[];
        field: EventGroupField;
        roots: readonly TagNode[];
      }>,
    ): Set<string> => {
      if (
        level.tags !== undefined &&
        level.tags !== null &&
        level.tags.length > 0
      ) {
        return new Set(level.tags);
      }

      return level.parent === undefined || level.parent === null
        ? pickTopsAtDepth(level.depth ?? 1, tree)
        : findChildIds(tree.roots, level.parent);
    },
    [findChildIds, pickTopsAtDepth],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { pickTops };
}
