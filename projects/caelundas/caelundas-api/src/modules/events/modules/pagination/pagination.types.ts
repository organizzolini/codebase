// 🏷️ Types

/** One page of top-level rows, validated. */
export interface Page {
  /** Its place among the pages, from 1. */
  page: number;
  /** How many top-level rows it holds at most. */
  size: number;
}

/** Unvalidated pagination input. */
export interface PageInput {
  page?: null | number | undefined;
  size?: null | number | undefined;
}
