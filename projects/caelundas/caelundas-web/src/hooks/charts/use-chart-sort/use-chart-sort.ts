import { useMemo } from "react";

import type { ChartsNoticeKind } from "../../../components/calendar-display/calendar-charts/calendar-charts.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseMetricLayoutResult } from "../../metrics/use-metric-layout/use-metric-layout.types";
import type { UseChartSortResult } from "./use-chart-sort.types";

// 🧩 Hook

/**
 * Orders a chart by a metric, and says why a chart has nothing to draw.
 */
export function useChartSort(): UseChartSortResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether a sort orders the groups by a metric.
     */
    const isMetricSort = (sort: GroupSort, metric: string): boolean => {
      return sort.key === "metric" && sort.metric === metric;
    };
    /**
     * The sorts after a click on a metric's sort button: appended ascending, then descending, then removed.
     */
    const cycleMetricSort = (
      sorts: readonly GroupSort[] | undefined,
      metric: string,
    ): GroupSort[] | undefined => {
      const current = sorts ?? [];
      const direction = findMetricSortDirection(sorts, metric);

      if (direction === undefined) {
        return [...current, { direction: "asc", key: "metric", metric }];
      }

      const next =
        direction === "asc"
          ? current.map((sort) =>
              isMetricSort(sort, metric)
                ? { ...sort, direction: "desc" as const }
                : sort,
            )
          : current.filter((sort) => !isMetricSort(sort, metric));

      return next.length === 0 ? undefined : next;
    };
    /**
     * The way a metric's sort orders the groups; none when no sort is by it.
     */
    const findMetricSortDirection = (
      sorts: readonly GroupSort[] | undefined,
      metric: string,
    ): GroupSort["direction"] | undefined => {
      return sorts?.find((sort) => isMetricSort(sort, metric))?.direction;
    };
    /**
     * Why there is no chart to draw: a failed read, metrics not read yet, or no group; nothing when there is one.
     */
    const findChartsNotice = (
      layout: Pick<UseMetricLayoutResult, "data" | "rows" | "status">,
    ): ChartsNoticeKind | undefined => {
      if (layout.status === "error") {
        return "error";
      }

      if (layout.data === undefined) {
        return "loading";
      }

      return layout.rows.length === 0 ? "empty" : undefined;
    };

    return { cycleMetricSort, findChartsNotice, findMetricSortDirection };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
