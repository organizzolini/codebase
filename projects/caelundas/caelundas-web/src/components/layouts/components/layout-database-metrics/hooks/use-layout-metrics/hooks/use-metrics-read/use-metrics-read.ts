import { useMemo } from "react";

import type { UseRangeDatesResult } from "../../../../../../hooks/use-range-dates/use-range-dates.types";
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
  tools: Pick<UseMetricTreeResult, "getSortMetric"> &
    Pick<UseRangeDatesResult, "getRangeDates">,
): UseMetricsReadResult {
  const { anchor, lastDay, metrics, sort } = options;
  const { getRangeDates, getSortMetric } = tools;

  // 🪝 Hooks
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
