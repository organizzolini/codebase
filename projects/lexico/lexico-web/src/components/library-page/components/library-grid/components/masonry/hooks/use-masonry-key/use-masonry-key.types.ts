import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Reads the key of a masonry card.
 */
export interface UseMasonryKeyResult {
  /**
   * The key of a card, empty for text.
   */
  keyOf: (card: ReactNode) => string;
  // TODO: Declare what the hook returns.
}
