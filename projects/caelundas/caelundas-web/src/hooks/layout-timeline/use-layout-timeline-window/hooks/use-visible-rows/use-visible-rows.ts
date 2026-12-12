import { useCallback } from "react";

import { TIMELINE_VIEWPORT } from "../../../../../components/layouts/layout-timeline/layout-timeline.constants";

import type { TimelineRowBox } from "../../../../../components/layouts/layout-timeline/components/timeline-window/calendar-timeline-window.types";
import type { UseTimelineWindowResult } from "../../../use-timeline-window/use-timeline-window.types";
import type { UseVisibleRowsResult } from "./use-visible-rows.types";

// 🧩 Hook

/**
 * Gives the visible rows functions.
 */
export function useVisibleRows(
  getVisibleTimelineRows: UseTimelineWindowResult["getVisibleTimelineRows"],
): UseVisibleRowsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Reports visible rows once a frame at most, now and on each scroll or resize, until the returned cleanup runs.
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
    [getVisibleTimelineRows],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { watchVisibleRows };
}

// 🔏 Private Functions

/**
 * The timeline body's rows in order, each with its height as laid out.
 */
function readRowBoxes(viewport: HTMLElement): TimelineRowBox[] {
  return [...viewport.querySelectorAll<HTMLElement>("[data-gantt-row]")].map(
    (row) => ({
      height: row.getBoundingClientRect().height,
      id: row.dataset["ganttRowId"] ?? "",
    }),
  );
}

/**
 * How far the timeline body has scrolled above its viewport's top, and how tall the viewport is.
 */
function readViewport(viewport: HTMLElement): {
  scrollTop: number;
  viewportHeight: number;
} {
  const firstRow = viewport.querySelector<HTMLElement>("[data-gantt-row]");
  const top = viewport.getBoundingClientRect().top;

  return {
    scrollTop: top - (firstRow?.getBoundingClientRect().top ?? top),
    viewportHeight: viewport.clientHeight,
  };
}
