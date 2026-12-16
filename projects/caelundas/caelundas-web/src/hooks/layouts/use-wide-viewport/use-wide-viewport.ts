import { useCallback } from "react";

import { WIDE_QUERY } from "./use-wide-viewport.constants";
import { readWideViewport } from "./use-wide-viewport.utilities";

import type { UseWideViewportResult } from "./use-wide-viewport.types";

// 🧩 Hook

/**
 * Gives whether the page is as wide as a tablet, and how to watch it cross that width.
 */
export function useWideViewport(): UseWideViewportResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Whether the page is tablet-wide, read synchronously so the first render knows.
   */
  const isWideViewport = useCallback(
    (): boolean => readWideViewport() === true,
    [],
  );

  /**
   * Calls back on crossing the tablet width; `useSyncExternalStore`'s subscribe shape.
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
