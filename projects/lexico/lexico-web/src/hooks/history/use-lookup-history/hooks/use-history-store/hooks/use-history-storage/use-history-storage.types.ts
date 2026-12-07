import type { HistoryEntry } from "../../../../use-lookup-history.types";

// 🏷️ Types

/**
 * Reads and writes the lookup history in browser storage.
 */
export interface UseHistoryStorageResult {
  /** The stored history, or none when storage is missing or invalid. */
  readLookupHistory: () => HistoryEntry[];
  /**
   * Remembers the history in this browser, if storage allows.
   */
  writeLookupHistory: (entries: readonly HistoryEntry[]) => void;
  // TODO: Declare what the hook returns.
}
