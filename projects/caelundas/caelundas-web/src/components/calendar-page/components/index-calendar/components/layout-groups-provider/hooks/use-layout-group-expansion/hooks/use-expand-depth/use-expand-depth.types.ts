// 🏷️ Types

/**
 * What expandDepth gives.
 */
export interface UseExpandDepthResult {
  /**
   * Depth opening every facet beneath a parent.
   */
  expandDepth: (facetCount: number, parentId: string) => number;
}
