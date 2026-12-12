// 🏷️ Types

/**
 * What calendar viewport gives.
 */
export interface UseCalendarViewportResult {
  /**
   * Whether the page is at least as wide as a tablet.
   */
  isWideViewport: () => boolean;
  /**
   * Calls back whenever the page crosses the tablet width, and returns.
   */
  subscribeToViewport: (onChange: () => void) => () => void;
}
