import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/** What pages one heading. */
export interface UseHeadingPagingResult {
  /** The query with the heading on another page or size. */
  paginate: (pagination: NonNullable<QueryState["pagination"]>) => QueryState;
}
