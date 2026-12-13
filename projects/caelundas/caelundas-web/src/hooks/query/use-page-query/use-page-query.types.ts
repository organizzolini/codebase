// 🏷️ Types

/**
 * A new page number, or a new row limit.
 */
export interface PageChange {
  limit?: number;
  page?: number;
}

/**
 * The page number and rows a page holds.
 */
export interface PageQuery {
  limit: number;
  page: number;
}

/**
 * The link's page and its handlers.
 */
export interface UsePageQueryResult {
  /** Whether the link holds the default. */
  isDefault: boolean;
  /** Writes a change to the link. */
  onChange: (change: Readonly<PageChange>) => void;
  /** Clears the link to the default. */
  onReset: () => void;
  /** What the link holds now. */
  value: PageQuery;
}
