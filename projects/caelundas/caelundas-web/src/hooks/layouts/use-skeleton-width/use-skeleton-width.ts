import { useCallback } from "react";

import type { UseSkeletonWidthResult } from "./use-skeleton-width.types";

// 🧩 Hook

/**
 * Gives the skeleton width functions.
 */
export function useSkeletonWidth(): UseSkeletonWidthResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The width assumed where there is no window to ask.
   */
  const isWideOnServer = useCallback((): boolean => true, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { isWideOnServer };
}
