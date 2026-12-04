// 🏷️ Types

/**
 * Orders names the way people read them, digits as numbers.
 */
export interface UseGroupNamesResult {
  /**
   * Orders text alphanumerically a name at a time along a path.
   */
  compareNatural: (left: string, right: string) => number;
  /**
   * Writes a derived group key as a heading reads it.
   */
  formatDerivedKey: (field: string, key: string) => string;
  // TODO: Declare what the hook returns.
}
