import { useLayoutNames } from "./hooks/use-layout-names/use-layout-names";
import { useWideViewport } from "./hooks/use-wide-viewport/use-wide-viewport";

import type { UseIndexPartsResult } from "./use-index-parts.types";

// 🧩 Hook

/**
 * Decides the layout's default, whether the viewport is wide, and the viewport subscription.
 */
export function useIndexParts(): UseIndexPartsResult {
  // 🪝 Hooks
  const { isWideViewport, subscribeToViewport } = useWideViewport();
  const { getDefaultLayout } = useLayoutNames();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getDefaultLayout,
    isWideViewport,
    subscribeToViewport,
  };
}
