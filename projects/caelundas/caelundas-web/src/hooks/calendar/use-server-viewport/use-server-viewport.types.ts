// 🏷️ Types

/**
 * What the server assumes of the viewport.
 */
export interface UseServerViewportResult {
  /**
   * The width assumed where there is no window to ask.
   */
  isWideOnServer: () => boolean;
  // TODO: Declare what the hook returns.
}
