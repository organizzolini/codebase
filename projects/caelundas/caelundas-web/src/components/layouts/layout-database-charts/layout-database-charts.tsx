import { useLayoutDatabaseCharts } from "../../../hooks/layout-database/use-layout-database-charts/use-layout-database-charts";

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
  const { charts, error, notice, open, refetch, status, toggle } =
    useLayoutDatabaseCharts(properties);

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
