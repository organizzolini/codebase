import { useCalendarViewport } from "./hooks/use-calendar-viewport/use-calendar-viewport";
import { useLayoutNames } from "./hooks/use-layout-names/use-layout-names";
import { useLayouts } from "./hooks/use-layouts/use-layouts";

import type { UseIndexPartsResult } from "./use-index-parts.types";

// 🧩 Hook

/**
 * Decides the layout's default, whether the viewport is wide, the render time zone and the viewport subscription.
 */
export function useIndexParts(): UseIndexPartsResult {
  // 🪝 Hooks
  const { isWideViewport, subscribeToViewport } = useCalendarViewport();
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
