import { useCallback } from "react";

import type { TimelineRowBox } from "../../../../../../../components/layouts/layout-timeline/components/timeline-window/calendar-timeline-window.types";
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
   * The timeline body's rows in order, each with its height as laid out.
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
   * How far the timeline body has scrolled above its viewport's top, and how tall the viewport is.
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
