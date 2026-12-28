// 🏷️ Types

/**
 * What eventGroupTime gives.
 */
export interface UseEventGroupTimeResult {
  /**
   * Writes a time key as its heading, such as "March 2026".
   */
  formatTimeKey: (key: string) => string;
}
