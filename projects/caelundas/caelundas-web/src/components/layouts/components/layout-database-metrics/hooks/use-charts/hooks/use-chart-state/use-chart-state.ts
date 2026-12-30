import { useCallback } from "react";

import type {
  SortingFacetInput,
  SortOrder,
} from "../../../../../../../../graphql/generated/operations";
import type { UseChartStateResult } from "./use-chart-state.types";

// 🧩 Hook

/**
 * Tells why a chart is not drawn, and reads and cycles a metric's sort.
 */
export function useChartState(): UseChartStateResult {
  // 🪝 Hooks

  // 🏗 Setup
  // Whether a sort orders the groups by a metric.
  const isMetricSort = useCallback(
    (sort: SortingFacetInput, metric: string): boolean => sort.field === metric,
    [],
  );

  // The way a metric's sort orders the groups; none when no sort is by it.
  const findMetricSortDirection = useCallback(
    (
      sorts: readonly SortingFacetInput[] | undefined,
      metric: string,
    ): SortOrder | undefined => {
      const found = sorts?.find((sort) => isMetricSort(sort, metric));

      return found?.order;
    },
    [isMetricSort],
  );

  // The sorts after a click on a metric's sort button: appended ascending, then descending, then removed.
  const cycleMetricSort = useCallback(
    (
      sorts: readonly SortingFacetInput[] | undefined,
      metric: string,
    ): SortingFacetInput[] | undefined => {
      const current = sorts ?? [];
      const direction = findMetricSortDirection(sorts, metric);

      if (direction === undefined) {
        return [...current, { field: metric, order: "ASCENDING" }];
      }

      const next =
        direction === "ASCENDING"
          ? current.map((sort) =>
              isMetricSort(sort, metric)
                ? { ...sort, order: "DESCENDING" as const }
                : sort,
            )
          : current.filter((sort) => !isMetricSort(sort, metric));

      return next.length === 0 ? undefined : next;
    },
    [findMetricSortDirection, isMetricSort],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    cycleMetricSort,
    findMetricSortDirection,
    isMetricSort,
  };
}
