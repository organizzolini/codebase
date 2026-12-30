// 🏷️ Types

/**
 * What the facet icons give.
 */
export interface UseFacetIconsResult {
  /**
   * The icon of each grouping facet's field, for a derived field.
   */
  getFacetIcons: (facetsKey: string) => (string | undefined)[];
}
