import type { ViewMatch } from "../../../../../components/querying/query-bar/components/view-strip/view-strip.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What the views are resolved against.
 */
export interface UseViewsProperties {
  facets: readonly FacetFieldsFragment[];
}

/**
 * The views the data can show, and the opening one.
 */
export interface UseViewsResult {
  /**
   * The opening view, when the data has its tags.
   */
  opening: undefined | ViewMatch;
  views: ViewMatch[];
}
