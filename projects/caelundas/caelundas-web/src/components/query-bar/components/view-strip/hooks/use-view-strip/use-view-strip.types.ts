import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { QueryStripModel } from "../../../query-strip/query-strip.types";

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
