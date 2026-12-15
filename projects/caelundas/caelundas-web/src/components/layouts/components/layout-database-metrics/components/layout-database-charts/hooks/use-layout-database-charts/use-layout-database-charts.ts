import { useMemo } from "react";

import { useLayoutMetricGroups } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../../../../hooks/use-layout-metrics/use-layout-metrics";
import { useMetricCatalog } from "../../../../hooks/use-metric-catalog/use-metric-catalog";

import { useChartParts } from "./hooks/use-chart-parts/use-chart-parts";

import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  LayoutChart,
  UseLayoutDatabaseChartsOptions,
  UseLayoutDatabaseChartsResult,
} from "./use-layout-database-charts.types";

// 🧩 Hook

/**
 * Gives the charts layout a chart per metric: the bars of every group shown, colored, with the sort each metric's button cycles.
 */
export function useLayoutDatabaseCharts(
  options: UseLayoutDatabaseChartsOptions,
): UseLayoutDatabaseChartsResult {
  const { compare, groupColors, onSortChange, sort } = options;

  // 🪝 Hooks
  const {
    buildChartBars,
    colorMetricGroups,
    cycleMetricSort,
    findChartsNotice,
    findMetricSortDirection,
    formatMetricValueCompact,
    listChartMetrics,
  } = useChartParts();
  const { catalog } = useMetricCatalog();
  // Dates cannot be charted, so a link that names them draws the rest.
  const metrics = useMemo(
    () => listChartMetrics(catalog, options.metrics),
    [catalog, options.metrics, listChartMetrics],
  );
  const read = useLayoutMetrics({ ...options, metrics });
  const { colorGroups, data, open, rows, toggle } = useLayoutMetricGroups(
    read.data,
    { rootsUntilTouched: true, sort },
  );
  const colors = useMemo(
    () => colorMetricGroups(colorGroups, groupColors),
    [colorGroups, groupColors, colorMetricGroups],
  );

  // 🏗 Setup
  const notice = findChartsNotice({ data, rows, status: read.status });
  const timeZone = data?.timezone ?? options.timeZone;
  const charts: LayoutChart[] = [];
  const format = (metric: MetricFieldsFragment, value: null | number): string =>
    formatMetricValueCompact(metric, value, timeZone);

  // A loop rather than a map keeps the call stack shallow.
  for (const slug of metrics) {
    const metric = catalog.bySlug.get(slug);

    if (metric !== undefined) {
      charts.push({
        bars: buildChartBars(rows, metric, { colors, compare, format }),
        metric,
        onSort:
          onSortChange === undefined
            ? undefined
            : () => {
                onSortChange(cycleMetricSort(sort, slug));
              },
        sortDirection: findMetricSortDirection(sort, slug),
      });
    }
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    charts,
    error: read.error,
    notice,
    open,
    refetch: read.refetch,
    status: read.status,
    toggle,
  };
}
