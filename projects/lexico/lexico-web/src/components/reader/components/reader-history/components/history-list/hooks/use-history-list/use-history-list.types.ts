import type { HistoryEntry } from "../../../../../../hooks/use-lookup-history/use-lookup-history.types";

// 🏷️ Types

/**
 * Titles, details and keys a history entry for the list.
 */
export interface UseHistoryListResult {
  /** The grey detail beside a title: a lookup's form. */
  entryDetail: (entry: HistoryEntry) => string;
  /**
   * A key that is unique among history entries.
   */
  entryKey: (entry: HistoryEntry) => string;
  /**
   * Where an entry came from, shown beneath it.
   */
  entryOrigin: (entry: HistoryEntry) => string;
  /** The bold line: the word, the search query, or the text title. */
  entryTitle: (entry: HistoryEntry) => string;
  // TODO: Declare what the hook returns.
}
