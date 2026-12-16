import { useLayoutNames } from "../../../use-layout-names/use-layout-names";
import { useLayouts } from "../../../use-layouts/use-layouts";
import { useWideViewport } from "../../use-wide-viewport";

import type { UseIndexPartsResult } from "./use-index-parts.types";

// 🧩 Hook

/**
 * Decides the layout's default, whether the viewport is wide, the render time zone and the viewport subscription.
 */
export function useIndexParts(): UseIndexPartsResult {
  // 🪝 Hooks
  const { isWideViewport, subscribeToViewport } = useWideViewport();
  const { readTimeZone } = useLayouts();
  const { getDefaultLayout } = useLayoutNames();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getDefaultLayout,
    isWideViewport,
    readTimeZone,
    subscribeToViewport,
  };
}
