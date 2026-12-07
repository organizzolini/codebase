import { useGroupQuery } from "../../query/use-group-query/use-group-query";
import { useSortQuery } from "../../query/use-sort-query/use-sort-query";

import { useFiltering } from "./hooks/use-filtering/use-filtering";
import { useSelecting } from "./hooks/use-selecting/use-selecting";
import { useUnofferedRewrite } from "./hooks/use-unoffered-rewrite/use-unoffered-rewrite";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  EventSortLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type {
  QueryParameters,
  UseQueryParametersResult,
} from "./use-query-parameters.types";

// 🧩 Hook

/**
 * Composes the seven operation hooks and rewrites a link naming a tag a menu leaves out.
 */
export function useQueryParameters(
  facets: readonly FacetFieldsFragment[] = [],
  options: Readonly<{
    effectiveFilter?: EventFilterQuery | undefined;
    unoffered?: Partial<QueryParameters> | undefined;
  }> = {},
): UseQueryParametersResult {
  const { effectiveFilter, unoffered } = options;
  // 🪝 Hooks
  useUnofferedRewrite(unoffered);
  const { filter, handleFilterChange } = useFiltering(effectiveFilter);
  const grouping = useGroupQuery(facets, { effectiveFilter });
  const selecting = useSelecting(facets);
  const sorting = useSortQuery();

  // 🏗 Setup

  // 💪 Handlers
  const handleSortChange = (
    next: readonly EventSortLevelInput[] | undefined,
  ): void => {
    sorting.onChange(next ?? []);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...selecting,
    filter,
    grouping: grouping.value,
    handleFilterChange,
    handleGroupingChange: grouping.onChange,
    handleSortChange,
    isDefaultGrouping: grouping.isDefault,
    sort: sorting.isDefault ? undefined : sorting.value,
  };
}
