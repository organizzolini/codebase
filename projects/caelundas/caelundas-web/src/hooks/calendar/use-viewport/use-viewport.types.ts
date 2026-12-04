// 🏷️ Types

/**
 * Reads and watches whether the page is as wide as a tablet.
 */
export interface UseViewportResult {
  /**
   * Whether the page is at least as wide as a tablet, read synchronously so the
   * first render already knows, rather than a frame later.
   */
  isWideViewport: () => boolean;
  /**
   * Calls back whenever the page crosses the tablet width, and returns how to
   * stop, in the shape `useSyncExternalStore` subscribes with.
   */
  subscribeToViewport: (onChange: () => void) => () => void;
  // TODO: Declare what the hook returns.
}
