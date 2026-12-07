import type { UseSkeletonWidthResult } from "./use-skeleton-width.types";

// 🧩 Hook

/**
 * Gives the skeleton width functions.
 */
export function useSkeletonWidth(): UseSkeletonWidthResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isWideOnServer };
}

// 🔏 Private Functions

/**
 * The width assumed where there is no window to ask.
 */
function isWideOnServer(): boolean {
  return true;
}
