import type { NumbersState } from "../../numbers-page.types";

// 🏷️ Types

/** What pages one heading. */
export interface UseHeadingPagingResult {
  /** The query with the heading on another page or size. */
  paginate: (
    pagination: NonNullable<NumbersState["pagination"]>,
  ) => NumbersState;
}
