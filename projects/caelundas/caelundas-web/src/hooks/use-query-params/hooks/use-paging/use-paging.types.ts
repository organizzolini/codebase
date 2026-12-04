// 🏷️ Types

/**
 * The link's page and page size, and the handlers that write them.
 */
export interface UsePagingResult {
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (size: number) => void;
  page: number | undefined;
  size: number | undefined;
}
