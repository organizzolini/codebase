// 🏷️ Types

/** One page of top-level rows, validated. */
export interface Page {
  /** How many top-level rows it holds at most. */
  limit: number;
  /** Its place among the pages, from 1. */
  page: number;
}

/** Unvalidated pagination input. */
export interface PageInput {
  limit?: null | number | undefined;
  page?: null | number | undefined;
}
