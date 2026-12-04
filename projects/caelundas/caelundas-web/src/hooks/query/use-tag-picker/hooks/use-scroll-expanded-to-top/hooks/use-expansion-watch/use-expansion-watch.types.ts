// 🏷️ Types

/**
 * Scrolls a newly opened branch to the top and watches expansion.
 */
export interface UseExpansionWatchResult {
  /**
   * Scrolls the row to the top of its list.
   */
  scrollRowToTop: (branch: HTMLElement) => void;
  /**
   * Scrolls each branch that opens to the top of its list.
   */
  watchExpansion: (root: HTMLElement) => () => void;
  // TODO: Declare what the hook returns.
}
