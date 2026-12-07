import { useFilterQuery } from "../../query/use-filter-query/use-filter-query";
import { useGroupQuery } from "../../query/use-group-query/use-group-query";
import { useSelectQuery } from "../../query/use-select-query/use-select-query";
import { useSortQuery } from "../../query/use-sort-query/use-sort-query";

import { useUnofferedRewrite } from "./hooks/use-unoffered-rewrite/use-unoffered-rewrite";

import type {
  EventSortLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type {
  UseQueryParametersOptions,
  UseQueryParametersResult,
} from "./use-query-parameters.types";

// 🧩 Hook

/**
 * Composes the operation hooks and rewrites a link naming a tag a menu leaves out.
 */
export function useQueryParameters(
  facets: readonly FacetFieldsFragment[],
  options: Readonly<UseQueryParametersOptions>,
): UseQueryParametersResult {
  const { effectiveFilter, layout, unoffered } = options;

  // 🪝 Hooks
  useUnofferedRewrite(unoffered);
  const filtering = useFilterQuery({ effectiveFilter });
  const grouping = useGroupQuery(facets, { effectiveFilter });
  const selecting = useSelectQuery(layout, facets);
  const sorting = useSortQuery();

  // 🏗 Setup
  const selected = selecting.isDefault ? undefined : selecting.value;

  // 💪 Handlers
  const handleColumnsChange = (next: readonly string[] | undefined): void => {
    selecting.onChange(next ?? []);
  };
  const handleSortChange = (
    next: readonly EventSortLevelInput[] | undefined,
  ): void => {
    sorting.onChange(next ?? []);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    columns: layout === "table" ? selected : undefined,
    grouping: grouping.value,
    handleColumnsChange,
    handleFilterChange: filtering.onChange,
    handleGroupingChange: grouping.onChange,
    handleSortChange,
    isDefaultGrouping: grouping.isDefault,
    metrics: layout === "table" ? undefined : selected,
    sort: sorting.isDefault ? undefined : sorting.value,
  };
}
