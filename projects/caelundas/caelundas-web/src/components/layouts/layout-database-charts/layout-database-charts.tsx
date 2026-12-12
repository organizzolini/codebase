import { useMemo } from "react";

import { useMetricCatalog } from "../../../hooks/layout/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useMetricLayout } from "../../../hooks/layout/use-metric-layout/use-metric-layout";
import { useChartParts } from "../../../hooks/params/use-charts/hooks/use-chart-parts/use-chart-parts";

import { ChartsNotice } from "./components/charts-notice/charts-notice";
import { MetricChart } from "./components/metric-chart/metric-chart";

import type { MetricFieldsFragment } from "../../../graphql/generated/operations";
import type { MetricLayoutProperties } from "../layout-database-metrics/metrics-layout.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The metrics' options, sorts, toolbar hooks and group colors the layout gets.
 */
export interface LayoutDatabaseChartsProperties extends MetricLayoutProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders a bar chart per metric: a bar per group shown, stacked by subgroup where the metric adds up.
 */
export function LayoutDatabaseCharts(
  properties: Readonly<LayoutDatabaseChartsProperties>,
): ReactNode {
  const { className, compare, groupColors, onSortChange, sort } = properties;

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
    () => listChartMetrics(catalog, properties.metrics),
    [catalog, properties.metrics, listChartMetrics],
  );
  const layout = useMetricLayout({
    ...properties,
    metrics,
    rootsUntilTouched: true,
  });
  const { colorGroups, data, error, open, refetch, rows, status, toggle } =
    layout;
  const colors = useMemo(
    () => colorMetricGroups(colorGroups, groupColors),
    [colorGroups, groupColors, colorMetricGroups],
  );

  // 🏗 Setup
  const notice = findChartsNotice(layout);
  const timeZone = data?.timezone ?? properties.timeZone;
  const charts: ReactNode[] = [];
  const format = (metric: MetricFieldsFragment, value: null | number): string =>
    formatMetricValueCompact(metric, value, timeZone);

  // A loop rather than a map keeps the call stack shallow.
  for (const slug of metrics) {
    const metric = catalog.bySlug.get(slug);

    if (metric !== undefined) {
      charts.push(
        <MetricChart
          key={slug}
          bars={buildChartBars(rows, metric, { colors, compare, format })}
          metric={metric}
          onOpen={open}
          onSort={
            onSortChange === undefined
              ? undefined
              : () => {
                  onSortChange(cycleMetricSort(sort, slug));
                }
          }
          onToggle={toggle}
          sortDirection={findMetricSortDirection(sort, slug)}
        />,
      );
    }
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-busy={status === "loading"}
      className={className}
      data-testid="layout-database-charts"
    >
      {notice === undefined ? (
        <div className="grid h-full grid-cols-1 content-start gap-4 overflow-y-auto p-4 lg:grid-cols-2">
          {charts}
        </div>
      ) : (
        <ChartsNotice
          error={error}
          kind={notice}
          onRetry={refetch}
        />
      )}
    </div>
  );
}
