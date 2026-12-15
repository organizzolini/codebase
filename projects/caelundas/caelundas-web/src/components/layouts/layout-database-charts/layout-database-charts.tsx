import { useLayoutOpen } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useChartMetrics } from "../../../hooks/metrics/use-layout-database-charts/hooks/use-chart-metrics/use-chart-metrics";
import { useLayoutDatabaseCharts } from "../../../hooks/metrics/use-layout-database-charts/use-layout-database-charts";
import { useLayoutMetricGroups } from "../../../hooks/metrics/use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../../../hooks/metrics/use-layout-metrics/use-layout-metrics";
import { toMetricQuery } from "../../../hooks/metrics/use-layout-metrics/use-layout-metrics.utilities";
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
  // The shared open groups are read beside the metrics, so the stacks of the two stay shallow.
  const shared = useLayoutOpen();
  const read = useLayoutMetrics({ ...properties, metrics });
  const query = toMetricQuery({ ...properties, ...read });
  // The levels are read here, at the top, so the stack of a read stays shallow beneath the layout.
  const levels = useGroupLevels(query, shared.state.expanded, shared.prune);
  useLayoutSync({ levels, onPageChange, open: shared, query });

  const grouped = useLayoutMetricGroups(levels, {
    open: shared,
    sort: properties.sort,
  });
  const { charts, error, notice, open, readError, refetch, status, toggle } =
    useLayoutDatabaseCharts(properties, { grouped, levels, metrics, read });

  // 🏗 Setup
  const chartList: ReactNode[] = [];

  // A loop rather than a mapping callback keeps the call stack shallow.
  for (const { bars, metric, onSort, sortDirection } of charts) {
    chartList.push(
      <MetricChart
        key={metric.slug}
        bars={bars}
        metric={metric}
        onOpen={open}
        onSort={onSort}
        onToggle={toggle}
        sortDirection={sortDirection}
      />,
    );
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
        <LayoutGroupsError
          error={readError}
          subject="charts"
        />
      ) : null}
      {notice === undefined ? (
        <div className="grid h-full grid-cols-1 content-start gap-4 overflow-y-auto p-4 lg:grid-cols-2">
          {chartList}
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
