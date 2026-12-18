import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { ViewMatch } from "../../view-strip.types";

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
