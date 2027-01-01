import { useLayoutEffect, useState } from "react";

import {
  HOURS_ATTRIBUTE,
  UNMEASURED_WIDTH,
} from "../../calendar-hour-grid.constants";

import type { UseGridWidthResult } from "./use-grid-width.types";
import type { RefObject as ReferenceObject } from "react";

// 🧩 Hook

/**
 * Measures how much of the days is on screen, before the first paint and as it changes.
 */
export function useGridWidth(
  root: ReferenceObject<HTMLDivElement | null>,
): UseGridWidthResult {
  // 🪝 Hooks
  const [width, setWidth] = useState(0);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useLayoutEffect(() => {
    const hours = root.current?.querySelector(`[${HOURS_ATTRIBUTE}]`);
    const measure = (): void => {
      setWidth(hours?.clientWidth ?? 0);
    };
    const observer = new ResizeObserver(measure);

    measure();
    if (hours) observer.observe(hours);

    return () => {
      observer.disconnect();
    };
  }, [root]);

  // 🎁 Result
  return { pageWidth: width || UNMEASURED_WIDTH, width };
}
