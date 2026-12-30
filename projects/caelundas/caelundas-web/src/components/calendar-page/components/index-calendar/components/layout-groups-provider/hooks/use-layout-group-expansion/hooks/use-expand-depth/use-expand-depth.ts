import type { UseExpandDepthResult } from "./use-expand-depth.types";

// 🧩 Hook

/**
 * Says how deep a read opening every facet goes.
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

/** Depth opening every facet beneath a parent down to the last facet's first events. */
function expandDepth(facetCount: number, parentId: string): number {
  return facetCount - (parentId.match(/\/\d+:/gu)?.length ?? 0) + 1;
}
