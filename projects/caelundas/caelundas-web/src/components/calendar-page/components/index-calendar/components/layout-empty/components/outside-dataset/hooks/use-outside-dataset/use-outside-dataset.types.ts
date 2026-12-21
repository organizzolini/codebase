// 🏷️ Types

/**
 * What the outside dataset gives.
 */
export interface UseOutsideDatasetResult {
  /**
   * Writes a date as the medium date of the data's time zone.
   */
  formatDate: (date: Date) => string;
}
