import { useMemo } from "react";

import { TIMELINE_VIEWPORT } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.constants";
import { useTimelineWindow } from "../use-timeline-window/use-timeline-window";

import type { TimelineRowBox } from "../../../components/calendar-display/calendar-timeline/components/timeline-window/calendar-timeline-window.types";
import type { UseRowWatchResult } from "./use-row-watch.types";

// 🧩 Hook

/**
 * Watches the timeline's body and reports which rows are in view.
 */
export function useRowWatch(): UseRowWatchResult {
  // 🪝 Hooks
  const { getVisibleTimelineRows } = useTimelineWindow();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The timeline body's rows in order, each with its height as laid out.
     */
    const readRowBoxes = (viewport: HTMLElement): TimelineRowBox[] => {
      return [
        ...viewport.querySelectorAll<HTMLElement>("[data-gantt-row]"),
      ].map((row) => ({
        height: row.getBoundingClientRect().height,
        id: row.dataset["ganttRowId"] ?? "",
      }));
    };
    /**
     * How far the timeline body has scrolled above its viewport's top, and how tall the viewport is.
     */
    const readViewport = (
      viewport: HTMLElement,
    ): { scrollTop: number; viewportHeight: number } => {
      const firstRow = viewport.querySelector<HTMLElement>("[data-gantt-row]");
      const top = viewport.getBoundingClientRect().top;

      return {
        scrollTop: top - (firstRow?.getBoundingClientRect().top ?? top),
        viewportHeight: viewport.clientHeight,
      };
    };
    /**
     * Reports visible rows once a frame at most, now and on each scroll or resize, until the returned cleanup runs.
     */
    const watchVisibleRows = (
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

        schedule();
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
    };

    return { watchVisibleRows };
  }, [getVisibleTimelineRows]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
