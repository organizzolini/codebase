import { useEffect, useState } from "react";

import {
  UNMEASURED_HEIGHT,
  UNMEASURED_WIDTH,
} from "../../../components/layout-states/virtual-list/virtual-list.constants";

import type { UseViewportSizeResult } from "./use-viewport-size.types";

// 🧩 Hook

/**
 * Gives the size of an element, as often as it changes; a phone's screen of rows until it is measured.
 */
export function useViewportSize(
  viewport: HTMLElement | null,
): UseViewportSizeResult {
  // 🪝 Hooks
  const [viewportHeight, setViewportHeight] = useState(UNMEASURED_HEIGHT);
  const [viewportWidth, setViewportWidth] = useState(UNMEASURED_WIDTH);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // A browser reports an observed element's size once as soon as it is
  // observed, and again whenever it changes.
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        setViewportHeight(target.clientHeight || UNMEASURED_HEIGHT);
        setViewportWidth(target.clientWidth || UNMEASURED_WIDTH);
      }
    });

    if (viewport !== null) {
      observer.observe(viewport);
    }

    return () => {
      observer.disconnect();
    };
  }, [viewport]);

  // 🎁 Result
  return { viewportHeight, viewportWidth };
}
