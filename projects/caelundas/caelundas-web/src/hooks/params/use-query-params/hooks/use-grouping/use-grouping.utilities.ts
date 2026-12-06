import { toGroupSearch } from "../../use-query-params.utilities";

import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { QueryParameters } from "../../use-query-params.types";

// 🌎 Public Functions

/**
 * The link after a grouping change: the grouping and the rules its tags own are mirrored in one entry, and the first page returns.
 */
export function toGroupingSearch(
  previous: Readonly<QueryParameters>,
  grouping: EventGrouping,
  context: Readonly<{
    effectiveFilter: EventFilterQuery;
    fields: readonly EventGroupField[];
  }>,
): QueryParameters {
  return { ...toGroupSearch(previous, grouping, context), page: undefined };
}
