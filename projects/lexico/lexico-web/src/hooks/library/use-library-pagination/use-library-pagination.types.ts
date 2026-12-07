// 🏷️ Types

/**
 * Numbers the pages and words a page past the end.
 */
export interface UseLibraryPaginationResult {
  /** Whether a page lies beyond the last page of a library. */
  isPastEnd: (page: number, totalCount: number, pageCount: number) => boolean;
  /** The page numbers to offer, with a gap where pages are skipped. */
  pageNumbers: (page: number, pageCount: number) => ("gap" | number)[];
  /** Says the page asked for does not exist, and how many do. */
  pastEndMessage: (page: number, pageCount: number) => string;
  // TODO: Declare what the hook returns.
}
