import { useCallback, useMemo } from "react";

import { useMetricCatalog } from "../../../../../../hooks/use-metric-catalog/use-metric-catalog";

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
  const { chartTools, formatMetricValueCompact, grouped, properties, read } =
    options;
  const { compare, groupColors, onSortChange, sort } = properties;
  const { groups, rows } = grouped;

  // 🪝 Hooks
  const {
    buildChartBars,
    colorMetricGroups,
    cycleMetricSort,
    findMetricSortDirection,
  } = chartTools;
  const { catalog } = useMetricCatalog();
  const colors = useMemo(
    () => colorMetricGroups(groups, groupColors),
    [groups, groupColors, colorMetricGroups],
  );

  // 🏗 Setup
  const zone = read.data.timezone;
  const isEmpty = rows.length === 0;
  const charts: LayoutChart[] = [];
  const format = useCallback(
    (metric: MetricFieldsFragment, value: null | number): string =>
      formatMetricValueCompact(metric, value, zone),
    [formatMetricValueCompact, zone],
  );

  // A loop rather than a map keeps the call stack shallow.
  for (const slug of read.metrics) {
    const metric = catalog.bySlug.get(slug);

    if (metric !== undefined) {
      charts.push({
        bars: buildChartBars(rows, metric, { colors, compare, format }),
        metric,
        onSort:
          onSortChange === undefined
            ? undefined
            : () => {
                onSortChange(slug, (held) => cycleMetricSort(held, slug));
              },
        sortDirection: findMetricSortDirection(sort, slug),
      });
    }
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { charts, isEmpty };
}
