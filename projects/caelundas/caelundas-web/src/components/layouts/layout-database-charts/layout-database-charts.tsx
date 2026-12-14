import { useChartMetrics } from "../../../hooks/layout-database/use-layout-database-charts/hooks/use-chart-metrics/use-chart-metrics";
import { useLayoutDatabaseCharts } from "../../../hooks/layout-database/use-layout-database-charts/use-layout-database-charts";
import { useMetricRead } from "../../../hooks/layout-database/use-layout-metrics/hooks/use-metric-read/use-metric-read";
import { useLayoutSync } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useGroupLevels } from "../../../hooks/query-data/use-group-levels/use-group-levels";
import { LayoutGroupsError } from "../../layout-states/layout-groups-error/layout-groups-error";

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
  const { className, onPageChange } = properties;

  // 🪝 Hooks
  const { metrics } = useChartMetrics(properties.metrics);
  const {
    open: shared,
    query,
    read,
  } = useMetricRead({ ...properties, metrics });
  // The levels are read here, at the top, so the stack of a read stays shallow beneath the layout.
  const levels = useGroupLevels(query, shared.state.expanded, shared.prune);
  useLayoutSync({ levels, onPageChange, open: shared, query });

  const { charts, error, notice, open, readError, refetch, status, toggle } =
    useLayoutDatabaseCharts(properties, {
      levels,
      metrics,
      open: shared,
      read,
    });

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
        <LayoutGroupsError
          error={readError}
          subject="charts"
        />
      ) : null}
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
