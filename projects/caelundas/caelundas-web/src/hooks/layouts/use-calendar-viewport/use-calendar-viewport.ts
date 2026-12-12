import { useCallback } from "react";

import { WIDE_QUERY } from "../../../components/layouts/layouts/components/layouts-viewport/layouts-viewport.constants";

import type { UseCalendarViewportResult } from "./use-calendar-viewport.types";

// 🧩 Hook

/**
 * Gives whether the page is as wide as a tablet, and how to watch it cross that width.
 */
export function useCalendarViewport(): UseCalendarViewportResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Whether the page is at least as wide as a tablet, read synchronously so the
   * first render already knows, rather than a frame later.
   */
  const isWideViewport = useCallback(
    (): boolean => globalThis.matchMedia(WIDE_QUERY).matches,
    [],
  );

  /**
   * Calls back whenever the page crosses the tablet width, and returns how to
   * stop, in the shape `useSyncExternalStore` subscribes with.
   */
  const subscribeToViewport = useCallback(
    (onChange: () => void): (() => void) => {
      const list = globalThis.matchMedia(WIDE_QUERY);

      list.addEventListener("change", onChange);

      return () => {
        list.removeEventListener("change", onChange);
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { isWideViewport, subscribeToViewport };
}
