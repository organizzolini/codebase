import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Deals cards into columns and reads a card's key.
 */
export interface UseMasonryResult {
  /**
   * Deals items round-robin into columns, so the first sit side by side.
   */
  dealColumns: <T>(items: readonly T[], count: number) => T[][];
  /**
   * The key of a card, empty for text.
   */
  keyOf: (card: ReactNode) => string;
  // TODO: Declare what the hook returns.
}
