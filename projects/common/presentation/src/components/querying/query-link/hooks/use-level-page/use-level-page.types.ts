import type { QueryState } from "../../../query-bar/query-bar.types";

// 🏷️ Types

/** A level's page and its query. */
export interface UseLevelPageResult {
  /** The page the level is on. */
  page: number;
  /** The query to read, with this level's page. */
  query: QueryState;
  /** Rows per page, from the URL. */
  size: number;
}
