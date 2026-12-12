import { useCallback } from "react";

import type { EventFilterOption } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { TagNode } from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { UseTagTreeResult } from "./use-tag-tree.types";

// 🧩 Hook

/**
 * Gives the arranger of the tags of a root as a tree.
 */
export function useTagTree(): UseTagTreeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Arranges the tags of a root as a tree, from their depth-first order and depths.
   */
  const buildTagTree = useCallback(
    (
      options: readonly EventFilterOption[],
      depths: readonly number[],
    ): TagNode[] => {
      const roots: TagNode[] = [];
      const stack: TagNode[] = [];

      for (const [index, option] of options.entries()) {
        const depth = Math.min(depths[index] ?? 0, stack.length);
        const node = {
          children: [],
          depth,
          id: option.value,
          label: option.label,
        };
        const parent = stack[depth - 1];

        if (parent === undefined) {
          roots.push(node);
        } else {
          parent.children.push(node);
        }

        stack.length = depth;
        stack.push(node);
      }

      return roots;
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildTagTree };
}
