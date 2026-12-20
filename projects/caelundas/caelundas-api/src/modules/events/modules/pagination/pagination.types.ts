// 🏷️ Types

/** One page of rows, with the counts of the whole list. */
export interface CutRows<Row> {
  /** How many pages the whole list takes: at least one. */
  count: number;
  limit: number;
  /** The page's place, kept within the pages there are. */
  page: number;
  /** The rows of the page. */
  rows: Row[];
  /** How many rows the whole list holds. */
  total: number;
}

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
