// 🏷️ Types

/**
 * Finds where the page list starts, in pixels.
 */
export interface UsePageOffsetResult {
  /**
   * Where the list starts: a little above the first page showing.
   */
  startOffset: (first: number) => number;
  // TODO: Declare what the hook returns.
}
