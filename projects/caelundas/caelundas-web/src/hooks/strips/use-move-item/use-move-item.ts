import { useMemo } from "react";

import type { UseMoveItemResult } from "./use-move-item.types";

// 🧩 Hook

/**
 * Moves a list item one place left or right.
 */
export function useMoveItem(): UseMoveItemResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The list with the item at an index moved one place along. */
    const moveListItem = <Item>(
      list: readonly Item[],
      index: number,
      step: -1 | 1,
    ): Item[] => {
      const target = index + step;
      const item = list[index];

      if (item === undefined || target < 0 || target >= list.length) {
        return [...list];
      }

      const rest = list.filter((_, position) => position !== index);

      return [...rest.slice(0, target), item, ...rest.slice(target)];
    };

    return { moveListItem };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
