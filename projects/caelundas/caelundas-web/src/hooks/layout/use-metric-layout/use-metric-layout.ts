import { useEffect, useMemo } from "react";

import {
  getSortMetric,
  sortMetricGroups,
} from "../../../components/layouts/metrics/components/calendar-metrics-tree/calendar-metrics-tree.utilities";
import { createTableNavigation } from "../../../components/layouts/table/table.utilities";

import { useMetricExpansion } from "./hooks/use-metric-expansion/use-metric-expansion";
import { useMetricGroupRows } from "./hooks/use-metric-group-rows/use-metric-group-rows";
import { useMetrics } from "./hooks/use-metrics/use-metrics";

import type { MetricsData } from "../../../components/layouts/metrics/metrics.types";
import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type {
  UseMetricLayoutOptions,
  UseMetricLayoutResult,
} from "./use-metric-layout.types";

// 🧩 Hook

/**
 * Everything a metric layout needs: sorted metrics, the groups shown, the table's open groups, and the toolbar's navigation by days.
 */
export function useMetricLayout(
  options: Readonly<UseMetricLayoutOptions>,
): UseMetricLayoutResult {
  const {
    onNavigationChange,
    onRangeChange,
    rootsUntilTouched = false,
    sort,
    ...query
  } = options;
  const { anchor, lastDay, timeZone } = query;

  // 🪝 Hooks
  // A sort by a metric not shown still needs its numbers, so they are read too.
  const read = useMemo(
    () => addSortMetrics(query.metrics, sort),
    [query.metrics, sort],
  );
  const metrics = useMetrics({ ...query, metrics: read });
  // Every group the API returns, empty ones too: none is ever left out.
  const colorGroups = useMemo(
    () => sortMetricGroups(metrics.data?.groups ?? [], sort),
    [metrics.data, sort],
  );
  const data = useMemo(
    () =>
      metrics.data === undefined
        ? undefined
        : {
            ...keepShownTotals(metrics.data, query.metrics),
            groups: colorGroups,
          },
    [colorGroups, metrics.data, query.metrics],
  );

  const { expanded, open, toggle } = useMetricExpansion(
    data,
    rootsUntilTouched,
  );
  const { rows } = useMetricGroupRows(data, expanded);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    onNavigationChange(
      createTableNavigation({
        anchor,
        lastDay,
        onRangeChange,
        timeZone,
      }),
    );
  }, [anchor, lastDay, onNavigationChange, onRangeChange, timeZone]);

  // 🎁 Result
  return {
    colorGroups,
    data,
    error: metrics.error,
    expanded,
    open,
    refetch: metrics.refetch,
    rows,
    status: metrics.status,
    toggle,
  };
}

// 🔏 Private Functions

/**
 * The metrics to read: those shown, then any a sort orders by that are not, so a sort never ranks by nothing.
 */
function addSortMetrics(
  metrics: readonly string[],
  sorts: readonly GroupSort[] | undefined,
): readonly string[] {
  const wanted = new Set(metrics);

  for (const sort of sorts ?? []) {
    const metric = getSortMetric(sort);

    if (metric !== undefined) {
      wanted.add(metric);
    }
  }

  return wanted.size === metrics.length ? metrics : [...wanted];
}

/**
 * The totals of the metrics shown only, the others having been read to sort by.
 */
function keepShownTotals(
  data: MetricsData,
  metrics: readonly string[],
): MetricsData {
  return data.total.every((value) => metrics.includes(value.metric))
    ? data
    : {
        ...data,
        total: data.total.filter((value) => metrics.includes(value.metric)),
      };
}
