import type {
  HistoryEntry,
  LookupDraft,
  SearchDraft,
  TextDraft,
} from "../../use-lookup-history.types";

// 🏷️ Types

/**
 * Reads, records and writes the lookup history in storage.
 */
export interface UseHistoryStoreResult {
  /** The stored history, or none when storage is missing or invalid. */
  readLookupHistory: () => HistoryEntry[];
  /** Puts a lookup first, replacing the same word's earlier one. */
  recordLookup: (
    entries: readonly HistoryEntry[],
    draft: LookupDraft,
    now: number,
  ) => HistoryEntry[];
  /** Puts a search first, replacing an identical one; blank records nothing. */
  recordSearch: (
    entries: readonly HistoryEntry[],
    draft: SearchDraft,
    now: number,
  ) => HistoryEntry[];
  /** Puts a text opening first, unless it repeats the newest entry. */
  recordText: (
    entries: readonly HistoryEntry[],
    draft: TextDraft,
    now: number,
  ) => HistoryEntry[];
  /**
   * Remembers the history in this browser, if storage allows.
   */
  writeLookupHistory: (entries: readonly HistoryEntry[]) => void;
  // TODO: Declare what the hook returns.
}
