import type { QueryFacetModel } from "../../../components/controls/query-strip/query-strip.types";

// 🏷️ Types

/**
 * The locked facets drawn before and after the user's groups.
 */
export interface UseLockedFacetsResult {
  /**
   * Set by a timeline, which divides rows by group and then its axis by time.
   */
  after: QueryFacetModel[];
  /**
   * Set by a calendar layout, which divides events by date before any group.
   */
  before: QueryFacetModel[];
  /**
   * The facets' labels, which a folded strip counts.
   */
  names: { after: string[]; before: string[] };
}
