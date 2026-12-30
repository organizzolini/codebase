// 🏷️ Types

/** A facet's end. */
export interface UseFacetEndResult {
  toFacetEnd: (facet: {
    error: Error | undefined;
    isLoading?: boolean;
    page: number;
    path: readonly string[];
    size: number;
    total: number | undefined;
  }) => { hasStatus: boolean; isPaged: boolean; skipped: number };
}
