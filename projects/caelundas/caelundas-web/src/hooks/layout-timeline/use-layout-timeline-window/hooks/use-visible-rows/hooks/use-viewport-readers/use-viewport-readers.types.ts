import type { TimelineRowBox } from "../../../../../../../components/layouts/layout-timeline/components/timeline-window/calendar-timeline-window.types";

// 🏷️ Types

/**
 * What the viewport readers give.
 */
export interface UseViewportReadersResult {
  /**
   * Reads the body's rows in order, each with its height.
   */
  readRowBoxes: (viewport: HTMLElement) => TimelineRowBox[];
  /**
   * Reads how far the body has scrolled and how tall it is.
   */
  readViewport: (viewport: HTMLElement) => {
    scrollTop: number;
    viewportHeight: number;
  };
}
