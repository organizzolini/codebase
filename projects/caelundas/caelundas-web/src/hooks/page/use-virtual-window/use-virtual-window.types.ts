// 🏷️ Types

/**
 * What virtual window gives.
 */
export interface UseVirtualWindowResult {
  /**
   * Lays rows of the given heights end to end, returning.
   */
  getRowOffsets: (heights: readonly number[]) => number[];
  /**
   * Picks the rows shown for a scroll position, plus overscan.
   */
  getVirtualWindow: (input: VirtualWindowInput) => VirtualWindow;
}

/**
 * The rows to render: `start` is included and `end` is not.
 */
export interface VirtualWindow {
  end: number;
  start: number;
}

/**
 * Scroll position, viewport height, row offsets, and overscan.
 */
export interface VirtualWindowInput {
  /**
   * Each row's top in pixels, then the list's full height, as
   * {@link getRowOffsets} writes them.
   */
  offsets: readonly number[];
  /**
   * How many rows to render beyond each edge, so a fast scroll does not
   * show blank space before the next render.
   */
  overscan: number;
  scrollTop: number;
  viewportHeight: number;
}
