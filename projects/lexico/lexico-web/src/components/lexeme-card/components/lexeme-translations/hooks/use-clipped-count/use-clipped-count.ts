import { useMemo } from "react";

import type { UseClippedCountResult } from "./use-clipped-count.types";

// 🧩 Hook

/**
 * Counts the translations clipped below a list's first lines.
 */
export function useClippedCount(): UseClippedCountResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** How many of a list's items end below its first two lines. */
    const countClipped = (list: HTMLElement): number => {
      const lineHeight = Number.parseFloat(getComputedStyle(list).lineHeight);
      const limit = 2 * (Number.isNaN(lineHeight) ? 20 : lineHeight);
      const top = list.getBoundingClientRect().top;

      return [...list.children].filter(
        (item) => item.getBoundingClientRect().bottom - top > limit + 0.5,
      ).length;
    };

    return { countClipped };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
