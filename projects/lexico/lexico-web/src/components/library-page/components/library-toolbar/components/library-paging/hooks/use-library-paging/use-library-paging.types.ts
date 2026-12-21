// 🏷️ Types

/**
 * Writes the range a page shows and lists the pages.
 */
export interface UseLibraryPagingResult {
  /** The rows a page shows, as first to last of total. */
  formatRange: (page: number, limit: number, totalCount: number) => string;
  /**
   * The page numbers a library of this many pages offers.
   */
  listPages: (pageCount: number) => number[];
  // TODO: Declare what the hook returns.
}
