// 🏷️ Types

/**
 * What event group order gives.
 */
export interface UseEventGroupOrderResult {
  /**
   * Orders text alphanumerically a name at a time along a path.
   */
  compareNatural: (left: string, right: string) => number;
}
