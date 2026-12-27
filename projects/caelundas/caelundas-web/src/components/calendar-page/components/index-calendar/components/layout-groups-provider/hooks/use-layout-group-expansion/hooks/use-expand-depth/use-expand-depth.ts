import type { UseExpandDepthResult } from "./use-expand-depth.types";

// 🧩 Hook

/**
 * Says how deep a read opening every level goes.
 */
export function useExpandDepth(): UseExpandDepthResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { expandDepth };
}

// 🔏 Private Functions

/** Depth opening every level beneath a parent down to the last level's first events. */
function expandDepth(levelCount: number, parentId: string): number {
  return levelCount - (parentId.match(/\/\d+:/gu)?.length ?? 0) + 1;
}
