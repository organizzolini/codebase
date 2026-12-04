// 🏷️ Types

/**
 * Clamps, counts and ranges the pages the strip loads.
 */
export interface UsePageStripResult {
  /**
   * The pages loaded, kept within the pages there are.
   */
  clampPages: (pages: number, count: number) => number;
  /**
   * How many pages the longest list takes at a page size.
   */
  getPageCount: (longest: number, limit: number) => number;
  /**
   * The events a page covers in the longest list, such as "26–50".
   */
  getPageRange: (page: number, limit: number, longest: number) => string;
  /**
   * The pages loaded after a page is checked or unchecked: pages load.
   */
  toLoadedPages: (page: number, checked: boolean) => number;
  // TODO: Declare what the hook returns.
}
