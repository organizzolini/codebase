import { useMemo } from "react";

import {
  toEventFilterInput,
  withDateRule,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { useRangeNavigation } from "../../layout-database-table/use-range-navigation/use-range-navigation";
import { useRangeDates } from "../../query-data/use-range-dates/use-range-dates";
import { useMetricTree } from "../use-metric-tree/use-metric-tree";

import { useMetricsRead } from "./hooks/use-metrics-read/use-metrics-read";
import { useMetrics } from "./hooks/use-metrics/use-metrics";

import type {
  UseLayoutMetricsOptions,
  UseLayoutMetricsResult,
} from "./use-layout-metrics.types";

// 🧩 Hook

/**
 * Reads the whole set's metrics over the days shown, with their change against the period before, and gives the toolbar its steps by days.
 */
export function useLayoutMetrics(
  options: Readonly<UseLayoutMetricsOptions>,
): UseLayoutMetricsResult {
  const { sort, ...query } = options;

  // 🪝 Hooks
  useRangeNavigation({
    anchor: query.anchor,
    lastDay: query.lastDay,
    onNavigationChange: query.onNavigationChange,
    onRangeChange: query.onRangeChange,
    timeZone: query.timeZone,
  });
  // The tree and the range are read beside the metrics, not within them, so the stack of a read stays shallow.
  const { getSortMetric } = useMetricTree();
  const { getRangeDates } = useRangeDates();
  const read = useMetricsRead(
    { ...query, sort },
    { getRangeDates, getSortMetric },
  );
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
