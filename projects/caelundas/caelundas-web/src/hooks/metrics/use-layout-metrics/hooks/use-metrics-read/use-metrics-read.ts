import { useMemo } from "react";

import { useCalendarRange } from "../../../../query-data/use-calendar-range/use-calendar-range";

import type { UseMetricTreeResult } from "../../../use-metric-tree/use-metric-tree.types";
import type {
  UseMetricsReadOptions,
  UseMetricsReadResult,
} from "./use-metrics-read.types";

// 🧩 Hook

/**
 * Gives the days to read and the metrics, with the ones a sort orders by.
 */
export function useMetricsRead(
  options: Readonly<UseMetricsReadOptions>,
  getSortMetric: UseMetricTreeResult["getSortMetric"],
): UseMetricsReadResult {
  const { anchor, lastDay, metrics, sort } = options;

  // 🪝 Hooks
  const { getRangeDates } = useCalendarRange();
  // A sort by a metric not shown still needs its numbers, so they are read too.
  const read = useMemo(() => {
    const wanted = new Set(metrics);

    for (const ordering of sort ?? []) {
      const metric = getSortMetric(ordering);

      if (metric !== undefined) {
        wanted.add(metric);
      }
    }

    return [...wanted];
  }, [metrics, sort, getSortMetric]);

  // 🏗 Setup
  const days = getRangeDates(anchor, lastDay);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { days: [days.first, days.last], metrics: read };
}
