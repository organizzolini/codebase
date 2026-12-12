import { useCallback } from "react";

import { TIMELINE_VIEWPORT } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.constants";
import { useViewportReaders } from "../use-viewport-readers/use-viewport-readers";

import type { UseTimelineWindowResult } from "../use-timeline-window/use-timeline-window.types";
import type { UseVisibleRowsResult } from "./use-visible-rows.types";

// 🧩 Hook

/**
 * Watches which timeline rows are visible, reporting them once a frame at most.
 */
export function useVisibleRows(
  getVisibleTimelineRows: UseTimelineWindowResult["getVisibleTimelineRows"],
): UseVisibleRowsResult {
  // 🪝 Hooks
  const { readRowBoxes, readViewport } = useViewportReaders();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Reports visible rows, once per frame at most, on scroll or resize.
   */
  const watchVisibleRows = useCallback(
    (
      container: HTMLElement,
      onChange: (visible: null | ReadonlySet<string>) => void,
    ): (() => void) => {
      let frame = 0;
      let viewport: HTMLElement | null = null;
      const measure = (): void => {
        frame = 0;

        if (viewport !== null) {
          onChange(
            getVisibleTimelineRows(
              readRowBoxes(viewport),
              readViewport(viewport),
            ),
          );
        }
      };
      const schedule = (): void => {
        frame ||= requestAnimationFrame(measure);
      };
      const resizes = new ResizeObserver(schedule);
      const attach = (): void => {
        // Most changes are the bars redrawn inside a body already found.
        if (viewport?.isConnected === true) {
          return;
        }

        const found = container.querySelector<HTMLElement>(TIMELINE_VIEWPORT);

        if (found === null) {
          return;
        }

        viewport?.removeEventListener("scroll", schedule);
        resizes.disconnect();
        viewport = found;
        viewport.addEventListener("scroll", schedule, { passive: true });
        resizes.observe(viewport);

        if (viewport.firstElementChild !== null) {
          resizes.observe(viewport.firstElementChild);
        }

        // Measured on the next frame, as a scroll or resize is.
        frame ||= requestAnimationFrame(measure);
      };
      const mutations = new MutationObserver(attach);

      mutations.observe(container, { childList: true, subtree: true });
      attach();

      return () => {
        cancelAnimationFrame(frame);
        mutations.disconnect();
        resizes.disconnect();
        viewport?.removeEventListener("scroll", schedule);
      };
    },
    [getVisibleTimelineRows, readRowBoxes, readViewport],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { watchVisibleRows };
}
