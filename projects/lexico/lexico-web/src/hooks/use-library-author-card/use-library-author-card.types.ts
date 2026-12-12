import type {
  LibraryMatchRow,
  LibraryTextRow,
} from "../../components/library-page/library-page.types";

// 🏷️ Types

/** Several fields' values as one line, with their match ranges moved to fit it. */
export interface LibraryJoinedLine {
  matches: LibraryMatchRow[];
  value: string;
}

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
