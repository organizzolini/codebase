import { useCallback } from "react";

import type { TimelineRowBox } from "../../../use-timeline-window/use-timeline-window.types";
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
   * The body's scroll above the viewport top, and the viewport height.
   */
  const readViewport = useCallback(
    (viewport: HTMLElement): { scrollTop: number; viewportHeight: number } => {
      const firstRow = viewport.querySelector<HTMLElement>("[data-gantt-row]");
      const top = viewport.getBoundingClientRect().top;

      return {
        scrollTop: top - (firstRow?.getBoundingClientRect().top ?? top),
        viewportHeight: viewport.clientHeight,
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { readRowBoxes, readViewport };
}
