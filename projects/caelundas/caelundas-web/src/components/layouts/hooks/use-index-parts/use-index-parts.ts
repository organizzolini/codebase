import { useCalendarViewport } from "../../../calendar-skeleton/hooks/use-calendar-viewport/use-calendar-viewport";

import { useEventsCalendar } from "./hooks/use-events-calendar/use-events-calendar";
import { useLayoutNames } from "./hooks/use-layout-names/use-layout-names";

import type { UseIndexPartsResult } from "./use-index-parts.types";

// 🧩 Hook

/**
 * Gives the index parts functions.
 */
export function useIndexParts(): UseIndexPartsResult {
  // 🪝 Hooks
  const { isWideViewport, subscribeToViewport } = useCalendarViewport();
  const { readTimeZone } = useEventsCalendar();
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
