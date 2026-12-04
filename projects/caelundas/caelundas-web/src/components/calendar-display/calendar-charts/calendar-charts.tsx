import { useMemo } from "react";

import { useCompactMetricFormat } from "../../../hooks/calendar/use-calendar-display/use-compact-metric-format";
import { useChartBars } from "../../../hooks/charts/use-chart-bars/use-chart-bars";
import { useChartColors } from "../../../hooks/charts/use-chart-colors/use-chart-colors";
import { useChartMetrics } from "../../../hooks/charts/use-chart-metrics/use-chart-metrics";
import { useChartSort } from "../../../hooks/charts/use-chart-sort/use-chart-sort";
import { useMetricLayout } from "../../../hooks/metrics/use-metric-layout/use-metric-layout";

import { ChartsNotice } from "./components/charts-notice/charts-notice";
import { MetricChart } from "./components/metric-chart/metric-chart";

import type { MetricLayoutProperties } from "../calendar-metrics/calendar-metrics-layout.types";
import type { MetricDescriptor } from "../calendar-metrics/calendar-metrics.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The metrics' options, sorts, toolbar hooks and group colors the layout gets.
 */
export interface CalendarChartsProperties extends MetricLayoutProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders a bar chart per metric: a bar per group shown, stacked by subgroup where the metric adds up.
 */
export function CalendarCharts(
  properties: Readonly<CalendarChartsProperties>,
): ReactNode {
  const { className, compare, groupColors, onSortChange, sort } = properties;

  // 🪝 Hooks
  const { buildChartBars } = useChartBars();
  const { colorMetricGroups } = useChartColors();
  const { cycleMetricSort, findChartsNotice, findMetricSortDirection } =
    useChartSort();
  const { formatMetricValueCompact } = useCompactMetricFormat();
  const { catalog, metrics } = useChartMetrics(properties.metrics);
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
  const charts: ReactNode[] = [];

  // A loop rather than a map keeps the call stack shallow.
  for (const slug of metrics) {
    const metric = catalog.bySlug.get(slug);

    if (metric !== undefined) {
      charts.push(
        <MetricChart
          key={slug}
          bars={buildChartBars(rows, metric, {
            colors,
            compare,
            format: (item: MetricDescriptor, value: null | number): string =>
              formatMetricValueCompact(
                item,
                value,
                data?.timezone ?? properties.timeZone,
              ),
          })}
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
      data-testid="calendar-charts"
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
