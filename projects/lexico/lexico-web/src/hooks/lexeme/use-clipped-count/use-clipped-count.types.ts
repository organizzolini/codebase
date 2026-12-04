// 🏷️ Types

/**
 * Counts the translations clipped below a list's first lines.
 */
export interface UseClippedCountResult {
  /** How many of a list's items end below its first two lines. */
  countClipped: (list: HTMLElement) => number;
  // TODO: Declare what the hook returns.
}
