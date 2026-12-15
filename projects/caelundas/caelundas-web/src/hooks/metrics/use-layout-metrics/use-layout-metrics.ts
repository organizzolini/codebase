import { useMemo } from "react";

import {
  toEventFilterInput,
  withDateRule,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";

import { useMetricsRead } from "./hooks/use-metrics-read/use-metrics-read";
import { useMetrics } from "./hooks/use-metrics/use-metrics";

import type { UseRangeDatesResult } from "../../query-data/use-range-dates/use-range-dates.types";
import type { UseMetricTreeResult } from "../use-metric-tree/use-metric-tree.types";
import type {
  UseLayoutMetricsOptions,
  UseLayoutMetricsResult,
} from "./use-layout-metrics.types";

// 🧩 Hook

/**
 * Reads the whole set's metrics over the days shown, with their change against the period before.
 */
export function useLayoutMetrics(
  options: Readonly<UseLayoutMetricsOptions>,
  tools: Pick<UseMetricTreeResult, "getSortMetric"> &
    Pick<UseRangeDatesResult, "getRangeDates">,
): UseLayoutMetricsResult {
  // The toolbar's steps are reported beside this read, by `useMetricRead`, so the stack of a read stays shallow.
  const { sort, ...query } = options;

  // 🪝 Hooks
  const read = useMetricsRead({ ...query, sort }, tools);
  const metrics = useMetrics({
    compareToPrevious: query.compare,
    filter: withDateRule(toEventFilterInput(query.filter), read.days),
    // The groups are read one level at a time beside it, so this read is of the whole set only.
    grouping: null,
    metrics: read.metrics,
  });
  // The totals of the metrics shown only, the others having been read to sort by.
  const data = useMemo(() => {
    const loaded = metrics.data;
    const shown = (loaded?.total ?? []).filter((value) =>
      query.metrics.includes(value.metric),
    );

    return loaded === undefined || shown.length === loaded.total.length
      ? loaded
      : { ...loaded, total: shown };
  }, [metrics.data, query.metrics]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    data,
    days: read.days,
    error: metrics.error,
    readMetrics: read.metrics,
    refetch: metrics.refetch,
    status: metrics.status,
  };
}
