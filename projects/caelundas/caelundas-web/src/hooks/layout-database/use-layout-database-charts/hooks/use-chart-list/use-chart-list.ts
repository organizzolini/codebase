import { useMemo } from "react";

import { useCharts } from "../../../use-charts/use-charts";
import { useMetricCatalog } from "../../../use-metric-catalog/use-metric-catalog";
import { useMetricCompact } from "../../../use-metric-compact/use-metric-compact";

import { readChartsState } from "./use-chart-list.utilities";

import type { MetricFieldsFragment } from "../../../../../graphql/generated/operations";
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
  const { grouped, levels, metrics, properties, read } = options;
  const { compare, groupColors, onSortChange, sort, timeZone } = properties;
  const { groups, rows } = grouped;

  // 🪝 Hooks
  const { formatMetricValueCompact } = useMetricCompact();
  const {
    buildChartBars,
    colorMetricGroups,
    cycleMetricSort,
    findChartsNotice,
    findMetricSortDirection,
  } = useCharts();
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
  const format = (metric: MetricFieldsFragment, value: null | number): string =>
    formatMetricValueCompact(metric, value, zone);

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
