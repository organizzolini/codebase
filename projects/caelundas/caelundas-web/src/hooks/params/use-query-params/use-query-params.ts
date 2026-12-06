import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { useFiltering } from "./hooks/use-filtering/use-filtering";
import { useFolding } from "./hooks/use-folding/use-folding";
import { useGrouping } from "./hooks/use-grouping/use-grouping";
import { usePaging } from "./hooks/use-paging/use-paging";
import { useSelecting } from "./hooks/use-selecting/use-selecting";
import { useSorting } from "./hooks/use-sorting/use-sorting";
import { useViewing } from "./hooks/use-viewing/use-viewing";
import { mergeSearch } from "./use-query-params.utilities";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type {
  QueryParameters,
  UseQueryParamsResult as UseQueryParametersResult,
} from "./use-query-params.types";

// 🧩 Hook

/**
 * Composes the seven operation hooks and rewrites a link naming a tag a menu leaves out.
 */
export function useQueryParams(
  facets: readonly FacetFieldsFragment[] = [],
  options: Readonly<{
    effectiveFilter?: EventFilterQuery | undefined;
    unoffered?: Partial<QueryParameters> | undefined;
  }> = {},
): UseQueryParametersResult {
  const { effectiveFilter, unoffered } = options;
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { filter, handleFilterChange } = useFiltering(effectiveFilter);
  const folding = useFolding();
  const grouping = useGrouping(facets, { effectiveFilter });
  const paging = usePaging();
  const selecting = useSelecting(facets);
  const sorting = useSorting();
  const viewing = useViewing();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // A link naming a tag a menu leaves out is rewritten without it, in place.
  useEffect(() => {
    if (unoffered !== undefined) {
      void navigate({ replace: true, search: mergeSearch(unoffered) });
    }
  }, [navigate, unoffered]);

  // 🎁 Result
  return {
    ...folding,
    ...paging,
    ...selecting,
    ...sorting,
    ...viewing,
    filter,
    grouping: grouping.grouping,
    handleFilterChange,
    handleGroupingChange: grouping.handleGroupingChange,
    isDefaultGrouping: grouping.isDefault,
  };
}
