import { useMemo } from "react";

import type { UseToggleSplitResult } from "./use-toggle-split.types";

// 🧩 Hook

/**
 * Holds countPicked, isSplitFull, toggleSplit.
 */
export function useToggleSplit(): UseToggleSplitResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * How many of a branch's leaves are picked.
     */
    const countPicked = (
      leaves: readonly string[],
      value: readonly string[],
    ): number => {
      let picked = 0;

      for (const leaf of leaves) {
        if (value.includes(leaf)) {
          picked += 1;
        }
      }

      return picked;
    };
    /**
     * Whether every leaf beneath a branch is picked; a branch.
     */
    const isSplitFull = (
      leaves: readonly string[],
      value: readonly string[],
    ): boolean => {
      return leaves.length > 0 && leaves.every((leaf) => value.includes(leaf));
    };
    /**
     * The picks after a split button: all leaves picked.
     */
    const toggleSplit = (
      leaves: readonly string[],
      value: readonly string[],
    ): string[] => {
      return isSplitFull(leaves, value)
        ? value.filter((row) => !leaves.includes(row))
        : [...new Set([...value, ...leaves])];
    };

    return { countPicked, isSplitFull, toggleSplit };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
