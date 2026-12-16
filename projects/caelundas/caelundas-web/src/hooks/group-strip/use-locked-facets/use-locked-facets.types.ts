import type { QueryFacetModel } from "../../../components/controls/query-strip/query-strip.types";

// 🏷️ Types

/**
 * The facets a layout sets itself.
 */
export interface UseLockedFacetsResult {
  /**
   * Drawn after the user's groups.
   */
  after: QueryFacetModel[];
  /**
   * Drawn before the user's groups.
   */
  before: QueryFacetModel[];
  /**
   * Their labels, which a folded strip counts.
   */
  names: { after: string[]; before: string[] };
}
