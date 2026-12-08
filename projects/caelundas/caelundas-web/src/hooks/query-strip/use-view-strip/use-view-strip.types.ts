import type { QueryStripModel } from "../../../components/controls/query-strip/query-strip.types";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ViewMatch } from "../../../components/querying/query-bar/components/view-strip/view-strip.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The facets the views resolve against, and the filter.
 */
export interface UseViewStripProperties {
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
}

/**
 * The View strip's model, with the views its tree lists.
 */
export interface UseViewStripResult extends QueryStripModel {
  /**
   * The views the data can show, in menu order.
   */
  views: ViewMatch[];
}
