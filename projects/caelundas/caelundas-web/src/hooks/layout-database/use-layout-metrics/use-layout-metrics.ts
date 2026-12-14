import { useMemo } from "react";

import {
  toEventFilterInput,
  withDateRule,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { useTableNavigation } from "../../layout-database-table/use-table-navigation/use-table-navigation";
import { useMetricTree } from "../use-metric-tree/use-metric-tree";

import { useMetricsRead } from "./hooks/use-metrics-read/use-metrics-read";
import { useMetrics } from "./hooks/use-metrics/use-metrics";

import type {
  UseLayoutMetricsOptions,
  UseLayoutMetricsResult,
} from "./use-layout-metrics.types";

// 🧩 Hook

/**
 * Reads the metrics of the whole set over the days shown and their change against the period before, and tells the toolbar how to step by days.
 */
export function useLayoutMetrics(
  options: Readonly<UseLayoutMetricsOptions>,
): UseLayoutMetricsResult {
  const { onNavigationChange, onRangeChange, sort, ...query } = options;
  const { anchor, lastDay, timeZone } = query;

  // 🪝 Hooks
  useTableNavigation({
    anchor,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
  });
  const { getSortMetric } = useMetricTree();
  const read = useMetricsRead({ ...query, sort }, getSortMetric);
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
