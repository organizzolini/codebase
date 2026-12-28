// 🏷️ Types

/**
 * What expandDepth gives.
 */
export interface UseExpandDepthResult {
  /**
   * Depth opening every level beneath a parent.
   */
  expandDepth: (levelCount: number, parentId: string) => number;
}
