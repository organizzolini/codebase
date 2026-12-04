import { useMemo } from "react";

import type { UseMoveItemResult } from "./use-move-item.types";

// 🧩 Hook

/**
 * Moves an item one step in a list.
 */
export function useMoveItem(): UseMoveItemResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Moves the item at an index one step, or leaves the list as it is at an end.
     */
    const moveItem = <Item>(
      items: readonly Item[],
      index: number,
      step: -1 | 1,
    ): Item[] => {
      const target = index + step;
      const moved = [...items];
      const [item] = moved.splice(index, 1);

      if (target < 0 || target >= items.length || item === undefined) {
        return [...items];
      }

      moved.splice(target, 0, item);

      return moved;
    };

    return { moveItem };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
