import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { QueryStripModel } from "../../../../../query-strip/query-strip.types";
import type { UseViewsResult } from "../use-views/use-views.types";

// 🏷️ Types

/**
 * The facets, the filter, and the views `useViews` resolved from those facets.
 */
export interface UseViewStripProperties extends UseViewsResult {
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
}

/**
 * The View strip's model.
 */
export type UseViewStripResult = QueryStripModel;
