import { useCallback, useMemo } from "react";

import { useMetricCatalog } from "../../../../../../hooks/use-metric-catalog/use-metric-catalog";

import { readChartsState } from "./use-chart-list.utilities";

import type { MetricFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { LayoutChart } from "../../use-layout-database-charts.types";
import type {
  UseChartListOptions,
  UseChartListResult,
} from "./use-chart-list.types";

// 🧩 Hook

/**
 * Gives a chart for each metric, its bars colored and its sort button wired; or why there is none.
 */
export function useChartList(
  options: Readonly<UseChartListOptions>,
): UseChartListResult {
  const {
    chartTools,
    formatMetricValueCompact,
    grouped,
    levels,
    metrics,
    properties,
    read,
  } = options;
  const { compare, groupColors, onSortChange, sort, timeZone } = properties;
  const { groups, rows } = grouped;

  // 🪝 Hooks
  const {
    buildChartBars,
    colorMetricGroups,
    cycleMetricSort,
    findChartsNotice,
    findMetricSortDirection,
  } = chartTools;
  const { catalog } = useMetricCatalog();
  const colors = useMemo(
    () => colorMetricGroups(groups, groupColors),
    [groups, groupColors, colorMetricGroups],
  );

  // 🏗 Setup
  const {
    isLoaded,
    status,
    timeZone: zone,
  } = readChartsState({
    grouped,
    levels,
    read,
    timeZone,
  });
  const notice = findChartsNotice({ isLoaded, rows, status });
  const charts: LayoutChart[] = [];
  const format = useCallback(
    (metric: MetricFieldsFragment, value: null | number): string =>
      formatMetricValueCompact(metric, value, zone),
    [formatMetricValueCompact, zone],
  );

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
  return { charts, notice };
}
