import type { NumbersState } from "../../numbers-page.types";

// 🏷️ Types

/** A level's page and its query. */
export interface UseLevelPageResult {
  /** The page the level is on. */
  page: number;
  /** The query to read, with this level's page. */
  query: NumbersState;
  /** Rows per page, from the URL. */
  size: number;
}
