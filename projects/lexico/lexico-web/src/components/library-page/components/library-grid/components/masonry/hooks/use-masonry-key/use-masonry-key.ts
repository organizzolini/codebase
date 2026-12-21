import { isValidElement, useMemo } from "react";

import type { UseMasonryKeyResult } from "./use-masonry-key.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Reads the key of a masonry card.
 */
export function useMasonryKey(): UseMasonryKeyResult {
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

    return { keyOf };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
