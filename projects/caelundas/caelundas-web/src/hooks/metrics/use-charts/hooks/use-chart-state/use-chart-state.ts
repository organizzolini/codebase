import { useCallback } from "react";

import type { ChartsNoticeKind } from "../../../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { SortDirection } from "../../../../../graphql/generated/operations";
import type { UseLayoutMetricGroupsResult } from "../../../use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../../../use-layout-metrics/use-layout-metrics.types";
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
    (sort: QuerySortLevel, metric: string): boolean =>
      sort.sortKey === "METRIC" && sort.metric === metric,
    [],
  );

  // The way a metric's sort orders the groups; none when no sort is by it.
  const findMetricSortDirection = useCallback(
    (
      sorts: readonly QuerySortLevel[] | undefined,
      metric: string,
    ): SortDirection | undefined => {
      const found = sorts?.find((sort) => isMetricSort(sort, metric));

      return found === undefined ? undefined : (found.sortDirection ?? "ASC");
    },
    [isMetricSort],
  );

  // The sorts after a click on a metric's sort button: appended ascending, then descending, then removed.
  const cycleMetricSort = useCallback(
    (
      sorts: readonly QuerySortLevel[] | undefined,
      metric: string,
    ): QuerySortLevel[] | undefined => {
      const current = sorts ?? [];
      const direction = findMetricSortDirection(sorts, metric);

      if (direction === undefined) {
        return [
          ...current,
          { metric, sortDirection: "ASC", sortKey: "METRIC" },
        ];
      }

      const next =
        direction === "ASC"
          ? current.map((sort) =>
              isMetricSort(sort, metric)
                ? { ...sort, sortDirection: "DESC" as const }
                : sort,
            )
          : current.filter((sort) => !isMetricSort(sort, metric));

      return next.length === 0 ? undefined : next;
    },
    [findMetricSortDirection, isMetricSort],
  );

  // Why there is no chart to draw: a failed read, metrics not read yet, or no group; nothing when there is one.
  const findChartsNotice = useCallback(
    (
      layout: Pick<UseLayoutMetricGroupsResult, "rows"> &
        Pick<UseLayoutMetricsResult, "status"> & { isLoaded: boolean },
    ): ChartsNoticeKind | undefined => {
      if (layout.status === "error") {
        return "error";
      }

      if (!layout.isLoaded) {
        return "loading";
      }

      return layout.rows.length === 0 ? "empty" : undefined;
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    cycleMetricSort,
    findChartsNotice,
    findMetricSortDirection,
    isMetricSort,
  };
}
