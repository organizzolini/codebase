import type { LibraryMatchRow } from "../../../components/library/library-grid/library-grid.types";
import type { HighlightSegment } from "../../../components/library/library-highlight/library-highlight.types";

// 🏷️ Types

/**
 * Splits a value at the ranges a search matched.
 */
export interface UseLibraryHighlightResult {
  /** Splits a value at the match ranges the API reported. */
  highlightSegments: (
    value: string,
    field: string,
    matches: readonly LibraryMatchRow[],
  ) => HighlightSegment[];
  // TODO: Declare what the hook returns.
}
