import { useCallback } from "react";

import type { TimelineRowBox } from "../use-window-rows/use-window-rows.types";
import type { UseViewportReadersResult } from "./use-viewport-readers.types";

// 🧩 Hook

/**
 * Gives the readers of a timeline body's rows and scroll.
 */
export function useViewportReaders(): UseViewportReadersResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The body's rows in order, each with its laid-out height.
   */
  const readRowBoxes = useCallback(
    (viewport: HTMLElement): TimelineRowBox[] => {
      const boxes: TimelineRowBox[] = [];

      for (const row of viewport.querySelectorAll<HTMLElement>(
        "[data-gantt-row]",
      )) {
        boxes.push({
          height: row.getBoundingClientRect().height,
          id: row.dataset["ganttRowId"] ?? "",
        });
      }

      return boxes;
    },
    [],
  );

  /**
   * The rows' scroll above the body's visible part, and its height.
   */
  const readViewport = useCallback(
    (viewport: HTMLElement): { scrollTop: number; viewportHeight: number } => {
      const firstRow = viewport.querySelector<HTMLElement>("[data-gantt-row]");
      const bodyTop = viewport.getBoundingClientRect().top;
      const top = Math.max(bodyTop, 0);
      const bottom = Math.min(
        bodyTop + viewport.clientHeight,
        globalThis.innerHeight,
      );

      return {
        scrollTop: top - (firstRow?.getBoundingClientRect().top ?? top),
        viewportHeight: bottom - top,
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { readRowBoxes, readViewport };
}
