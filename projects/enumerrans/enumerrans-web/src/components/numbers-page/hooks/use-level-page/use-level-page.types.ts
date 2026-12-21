import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/** A level's page, its query, and how to turn the page. */
export interface UseLevelPageResult {
  /** The page the level is on. */
  page: number;
  /** The query to read, with this level's page. */
  query: QueryState;
  setPage: (page: number) => void;
  /** Rows per page, from the URL. */
  size: number;
}
