import type { LibraryFilterParameters } from "../../../../../components/library/library-grid/library-grid.types";
import type { FilterQuery } from "@codebase/presentation";

// 🏷️ Types

/**
 * Converts between filter rules and the library's filters.
 */
export interface UseFilterQueryResult {
  /** Reads the URL's filters from a filter tree, skipping incomplete chips. */
  toFilterParameters: (query: FilterQuery) => LibraryFilterParameters;
  /** Builds the filter tree the URL's filters describe, one rule each. */
  toFilterQuery: (filters: Readonly<LibraryFilterParameters>) => FilterQuery;
  // TODO: Declare what the hook returns.
}
