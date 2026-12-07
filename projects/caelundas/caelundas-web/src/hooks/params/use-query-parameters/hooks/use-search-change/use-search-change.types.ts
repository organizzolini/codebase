import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { QueryParameters } from "../../use-query-parameters.types";

// 🏷️ Types

/**
 * The writers that turn a change into the link's next search.
 */
export interface UseSearchChangeResult {
  /** The filter with a rule per Group-picked tag root. */
  applyGroupRules: (
    filter: Readonly<EventFilterQuery>,
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ) => EventFilterQuery;
  /** A search updater writing a change over the previous link. */
  mergeSearch: (
    change: Readonly<Partial<QueryParameters>>,
  ) => (previous: QueryParameters) => QueryParameters;
  /** The grouping after a filter change. */
  syncGroupingFromFilter: (
    change: Readonly<{ next: EventFilterQuery; previous: EventFilterQuery }>,
    grouping: readonly EventGroupLevelInput[],
  ) => readonly EventGroupLevelInput[];
  /** The link after a filter change. */
  toFilterSearch: (
    previous: Readonly<QueryParameters>,
    filter: EventFilterQuery,
    effectiveFilter: EventFilterQuery,
  ) => QueryParameters;
  /** The link after a grouping change. */
  toGroupSearch: (
    previous: Readonly<QueryParameters>,
    group: readonly EventGroupLevelInput[],
    context: Readonly<{
      effectiveFilter: EventFilterQuery;
      fields: readonly EventGroupField[];
    }>,
  ) => QueryParameters;
}
