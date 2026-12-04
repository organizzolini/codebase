import { useMemo } from "react";

import { WIDE_QUERY } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-viewport.constants";

import type { UseViewportResult } from "./use-viewport.types";

// 🧩 Hook

/**
 * Reads and watches whether the page is as wide as a tablet.
 */
export function useViewport(): UseViewportResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const isWideViewport = (): boolean => {
      return globalThis.matchMedia(WIDE_QUERY).matches;
    };
    /**
     * Watches a media query, returning how to stop.
     */
    const subscribeToQuery = (
      query: string,
      onChange: () => void,
    ): (() => void) => {
      const list = globalThis.matchMedia(query);

      list.addEventListener("change", onChange);

      return () => {
        list.removeEventListener("change", onChange);
      };
    };
    const subscribeToViewport = (onChange: () => void): (() => void) => {
      return subscribeToQuery(WIDE_QUERY, onChange);
    };

    return { isWideViewport, subscribeToViewport };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
