import { useMemo } from "react";

import { useChartParts } from "../../../hooks/layout-database/use-layout-database-charts/hooks/use-chart-parts/use-chart-parts";
import { useLayoutDatabaseCharts } from "../../../hooks/layout-database/use-layout-database-charts/use-layout-database-charts";
import { useLayoutMetricGroups } from "../../../hooks/layout-database/use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../../../hooks/layout-database/use-layout-metrics/use-layout-metrics";
import { useMetricCatalog } from "../../../hooks/layout-database/use-metric-catalog/use-metric-catalog";

import { ChartsNotice } from "./components/charts-notice/charts-notice";
import { MetricChart } from "./components/metric-chart/metric-chart";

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
  const { className } = properties;

  // 🪝 Hooks
  const parts = useChartParts();
  const { listChartMetrics } = parts;
  const { catalog } = useMetricCatalog();
  // Dates cannot be charted, so a link that names them draws the rest.
  const metrics = useMemo(
    () => listChartMetrics(catalog, properties.metrics),
    [catalog, properties.metrics, listChartMetrics],
  );
  const read = useLayoutMetrics({ ...properties, metrics });
  const groups = useLayoutMetricGroups(read.data, {
    rootsUntilTouched: true,
    sort: properties.sort,
  });
  const { charts, error, notice, open, refetch, status, toggle } =
    useLayoutDatabaseCharts({ ...properties, groups, metrics, parts, read });

  // 🏗 Setup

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
          {charts.map(({ bars, metric, onSort, sortDirection }) => (
            <MetricChart
              key={metric.slug}
              bars={bars}
              metric={metric}
              onOpen={open}
              onSort={onSort}
              onToggle={toggle}
              sortDirection={sortDirection}
            />
          ))}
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
