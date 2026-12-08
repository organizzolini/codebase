import type { QueryStripModel } from "../../../components/controls/query-strip/query-strip.types";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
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
 * The View strip's model.
 */
export type UseViewStripResult = QueryStripModel;
