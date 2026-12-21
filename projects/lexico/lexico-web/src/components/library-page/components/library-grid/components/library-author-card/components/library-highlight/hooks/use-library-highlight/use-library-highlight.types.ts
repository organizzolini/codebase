import type { LibraryMatchRow } from "../../../../../../../../library-page.types";
import type { HighlightSegment } from "../../library-highlight.types";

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
