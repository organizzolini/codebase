// 🏷️ Types

/**
 * What event group labels gives.
 */
export interface UseEventGroupLabelsResult {
  /**
   * Writes a derived group key as a heading reads it, such.
   */
  formatDerivedKey: (field: string, key: string) => string;
}
