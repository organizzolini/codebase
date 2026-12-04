import type { LibraryJoinedLine } from "../../../components/library/library-author-card/library-author-card.types";
import type { LibraryTextRow } from "../../../components/library/library-grid/library-grid.types";

// 🏷️ Types

/**
 * Writes the lines, counts and years of an author card.
 */
export interface UseLibraryAuthorCardResult {
  /** The inscription attributes a search matched, as one line. */
  attributeLine: (row: LibraryTextRow) => LibraryJoinedLine;
  /** A Text's line and word counts as one string. */
  countsOf: (text: LibraryTextRow["text"]) => string;
  /**
   * A span of years as a card shows it.
   */
  formatYears: (start: null | number, end: null | number) => string;
  /** A card's works as one bullet-separated line, each title once. */
  previewOf: (works: readonly LibraryTextRow[], workCount: number) => string;
  // TODO: Declare what the hook returns.
}
