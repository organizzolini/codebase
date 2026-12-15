import { useMemo } from "react";

import {
  toEventFilterInput,
  toEventGroupingInput,
  withDateRule,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { useRangeNavigation } from "../../layout-database-table/use-range-navigation/use-range-navigation";
import { useMetricTree } from "../use-metric-tree/use-metric-tree";

import { useMetricsRead } from "./hooks/use-metrics-read/use-metrics-read";
import { useMetrics } from "./hooks/use-metrics/use-metrics";

import type {
  UseLayoutMetricsOptions,
  UseLayoutMetricsResult,
} from "./use-layout-metrics.types";

// 🧩 Hook

/**
 * Reads the metrics of the days shown and their change against the period before, and tells the toolbar how to step by days.
 */
export function useLayoutMetrics(
  options: Readonly<UseLayoutMetricsOptions>,
): UseLayoutMetricsResult {
  const { onNavigationChange, onRangeChange, sort, ...query } = options;
  const { anchor, lastDay, timeZone } = query;

  // 🪝 Hooks
  useRangeNavigation({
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
    grouping: toEventGroupingInput(query.grouping)?.levels ?? null,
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
    error: metrics.error,
    refetch: metrics.refetch,
    status: metrics.status,
  };
}
