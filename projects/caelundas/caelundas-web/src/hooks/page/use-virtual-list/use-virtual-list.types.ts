import type { UIEvent } from "react";

// 🏷️ Types

/**
 * What the virtual list gives.
 */
export interface UseVirtualListResult<Row> {
  /**
   * Follows a scroll, calling back once when the last row comes into view.
   */
  handleScroll: (event: UIEvent<HTMLDivElement>) => void;
  /**
   * Each row's top in pixels, then the list's full height.
   */
  offsets: number[];
  /**
   * Hands over the scrolling element, so its size is watched.
   */
  setViewport: (viewport: HTMLDivElement | null) => void;
  /**
   * The rows in view plus a few on each side.
   */
  shownRows: Row[];
  /**
   * The place of the first shown row among all of them.
   */
  start: number;
  /**
   * The list's width in pixels.
   */
  viewportWidth: number;
}
