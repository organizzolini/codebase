import { useLayoutNames } from "../../../../layout/use-layout-names/use-layout-names";
import { useLayouts } from "../../../use-layouts/use-layouts";
import { useCalendarViewport } from "../../use-calendar-viewport";

import type { UseIndexPartsResult } from "./use-index-parts.types";

// 🧩 Hook

/**
 * Gives the index parts functions.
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
