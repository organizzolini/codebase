import { useFiltering } from "./hooks/use-filtering/use-filtering";
import { useGrouping } from "./hooks/use-grouping/use-grouping";
import { useSelecting } from "./hooks/use-selecting/use-selecting";
import { useSorting } from "./hooks/use-sorting/use-sorting";
import { useUnofferedRewrite } from "./hooks/use-unoffered-rewrite/use-unoffered-rewrite";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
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
  const grouping = useGrouping(facets, { effectiveFilter });
  const selecting = useSelecting(facets);
  const sorting = useSorting();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...selecting,
    ...sorting,
    filter,
    grouping: grouping.grouping,
    handleFilterChange,
    handleGroupingChange: grouping.handleGroupingChange,
    isDefaultGrouping: grouping.isDefault,
  };
}
