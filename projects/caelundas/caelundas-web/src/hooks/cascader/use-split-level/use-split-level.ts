import { useMemo } from "react";

import type { SplitLevel } from "../../../components/calendar-query/branch-split-button/branch-split-button.types";
import type { UseSplitLevelResult } from "./use-split-level.types";

// 🧩 Hook

/**
 * Counts a branch's picks and tells how much of it is picked.
 */
export function useSplitLevel(): UseSplitLevelResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * How much of a parent's leaves is picked: none, some or all.
     */
    const toSplitLevel = (picked: number, total: number): SplitLevel => {
      if (picked === 0) {
        return "none";
      }

      return picked >= total ? "all" : "some";
    };
    /**
     * The count chip's text.
     */
    const toCountText = (picked: number, total: number): string | undefined => {
      return picked === 0 ? undefined : `${String(picked)}/${String(total)}`;
    };

    return { toCountText, toSplitLevel };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
