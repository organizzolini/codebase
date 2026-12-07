import type { LibraryTextRow } from "../../../components/library/library-grid/library-grid.types";
import type {
  LibraryNumbered,
  LibraryTextLevel,
} from "../../../components/library/library-text-tree/library-text-tree.types";

// 🏷️ Types

/**
 * Merges, numbers and splits the levels of the library's text tree.
 */
export interface UseLibraryTextTreeResult {
  /** Appends the rows a page brought, skipping any already held. */
  mergeRows: (
    current: readonly LibraryTextRow[],
    loaded: readonly LibraryTextRow[],
  ) => LibraryTextRow[];
  /** Reads a title ending in a number or a two-number range. */
  numberedOf: (row: LibraryTextRow) => LibraryNumbered | null;
  /** Splits a level of Texts into rows and groups of numbered buttons. */
  splitLevel: (
    rows: readonly LibraryTextRow[],
    depth: number,
  ) => LibraryTextLevel;
  // TODO: Declare what the hook returns.
}
