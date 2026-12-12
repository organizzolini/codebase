// 🏷️ Types

/**
 * What skeleton width gives.
 */
export interface UseSkeletonWidthResult {
  /**
   * The width assumed where there is no window to ask.
   */
  isWideOnServer: () => boolean;
}
