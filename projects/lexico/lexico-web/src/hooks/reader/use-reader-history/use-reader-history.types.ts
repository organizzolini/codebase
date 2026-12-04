import type {
  ReaderFocus,
  ReaderText,
} from "../../../components/reader/reader-lines/reader-lines.types";
import type {
  HistoryEntry,
  WordLookup,
} from "../../history/use-lookup-history/use-lookup-history.types";

// 🏷️ Types

/** What the reader's history hook needs from the page. */
export interface UseReaderHistoryParameters {
  /** Moves the reader's focus to a line, or clears it. */
  setFocus: (focus: null | ReaderFocus) => void;
  /** The text the reader has open. */
  text: Readonly<ReaderText>;
}

/**
 * Keeps the reader's history and the handlers that use it.
 */
export interface UseReaderHistoryResult {
  /** Clears the history. */
  clear: () => void;
  /** The history, newest first. */
  entries: HistoryEntry[];
  /** Focuses the line an entry names, when it is in this text. */
  handleFocusEntry: (entry: HistoryEntry | null) => void;
  /** Records a word lookup made in this text. */
  handleLookup: (lookup: WordLookup) => void;
  /** Opens an entry: a text, a search, or a line. */
  handleOpenEntry: (entry: HistoryEntry) => void;
  // TODO: Declare what the hook returns.
}
