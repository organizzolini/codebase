import type { QueryStripModel } from "../../../components/controls/query-strip/query-strip.types";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { UseViewsResult } from "./hooks/use-views/use-views.types";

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
