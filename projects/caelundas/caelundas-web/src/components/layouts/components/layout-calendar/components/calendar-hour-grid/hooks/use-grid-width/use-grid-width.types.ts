// 🏷️ Types

/**
 * What grid width gives.
 */
export interface UseGridWidthResult {
  /**
   * The width to draw by, a stand-in until measured.
   */
  pageWidth: number;
  /**
   * The width the hours show at once, in pixels; 0 until measured.
   */
  width: number;
}
