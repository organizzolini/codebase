import type { HistoryEntry } from "../../../reader/hooks/use-lookup-history/use-lookup-history.types";

// 🏷️ Types

/**
 * Summarizes and dates a history entry for its card.
 */
export interface UseHistoryCardResult {
  /** A card's body sentence: lookup, search, or text opened. */
  cardSummary: (entry: HistoryEntry) => string;
  /**
   * The time an entry was recorded, as the reader's locale writes it.
   */
  formatRecordedAt: (recordedAt: number) => string;
  // TODO: Declare what the hook returns.
}
