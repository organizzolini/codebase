import { toFilterSearch } from "../../use-query-params.utilities";

import type { EventFilterQuery } from "../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { QueryParameters } from "../../use-query-params.types";

// 🌎 Public Functions

/**
 * The link after a filter change: a group-owned rule edited or removed moves its Group level too, and the first page returns.
 */
export function toFilteringSearch(
  previous: Readonly<QueryParameters>,
  filter: EventFilterQuery,
  effectiveFilter: EventFilterQuery,
): QueryParameters {
  return {
    ...toFilterSearch(previous, filter, effectiveFilter),
    page: undefined,
  };
}
