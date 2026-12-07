import type {
  HistoryEntry,
  LookupEntry,
  TextEntry,
} from "../use-lookup-history/use-lookup-history.types";

// 🏷️ Types

/**
 * Tells whether a history entry is a lookup or a text opening.
 */
export interface UseEntryKindResult {
  /** Whether a history entry is a word lookup. */
  isLookupEntry: (entry: HistoryEntry) => entry is LookupEntry;
  /**
   * Whether a history entry is the opening of a text.
   */
  isTextEntry: (entry: HistoryEntry) => entry is TextEntry;
  // TODO: Declare what the hook returns.
}
