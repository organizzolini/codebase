import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_VIEW_ID } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.constants";
import { toFilterSearch } from "../../use-query-params.utilities";

import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.types";
import type { QueryParameters } from "../../use-query-params.types";

// 🌎 Public Functions

/**
 * The filter of the default view, or none when the data has no such view.
 */
export function getDefaultFilter(
  views: readonly ResolvedView[],
): EventFilterQuery {
  return (
    views.find((view) => view.id === DEFAULT_VIEW_ID)?.filter ??
    EMPTY_EVENT_FILTER
  );
}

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
