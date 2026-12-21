import { isValidElement, useMemo } from "react";

import type { UseMasonryResult } from "./use-masonry.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Deals cards into columns and reads a card's key.
 */
export function useMasonry(): UseMasonryResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The key of a card, empty for text.
     */
    const keyOf = (card: ReactNode): string => {
      return isValidElement(card) ? String(card.key) : "";
    };
    /**
     * Deals items round-robin into columns, so the first sit side by side.
     */
    const dealColumns = <T>(items: readonly T[], count: number): T[][] => {
      const columns: T[][] = Array.from(
        { length: Math.max(1, count) },
        () => [],
      );

      for (const [index, item] of items.entries()) {
        columns[index % columns.length]?.push(item);
      }

      return columns;
    };

    return { dealColumns, keyOf };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
