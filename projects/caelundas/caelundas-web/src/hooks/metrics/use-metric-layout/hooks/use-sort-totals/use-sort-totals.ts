import { useMemo } from "react";

import { useMetricSort } from "../../../use-metric-sort/use-metric-sort";

import type { EventMetricsData } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseSortTotalsResult } from "./use-sort-totals.types";

// 🧩 Hook

/**
 * Adds the sort's metrics and keeps the totals shown.
 */
export function useSortTotals(): UseSortTotalsResult {
  // 🪝 Hooks
  const { getSortMetric } = useMetricSort();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The totals of the metrics shown, and no others. */
    const keepShownTotals = (
      data: EventMetricsData,
      metrics: readonly string[],
    ): EventMetricsData => {
      return data.total.every((value) => metrics.includes(value.metric))
        ? data
        : {
            ...data,
            total: data.total.filter((value) => metrics.includes(value.metric)),
          };
    };
    /** The metrics to read: those shown, then any a sort orders by. */
    const addSortMetrics = (
      metrics: readonly string[],
      sorts: readonly GroupSort[] | undefined,
    ): readonly string[] => {
      const wanted = new Set(metrics);

      for (const sort of sorts ?? []) {
        const metric = getSortMetric(sort);

        if (metric !== undefined) {
          wanted.add(metric);
        }
      }

      return wanted.size === metrics.length ? metrics : [...wanted];
    };

    return { addSortMetrics, keepShownTotals };
  }, [getSortMetric]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
