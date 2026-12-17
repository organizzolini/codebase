import { useRangeNavigation } from "../../../hooks/layout-database-table/use-range-navigation/use-range-navigation";
import { useLayoutOpen } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useLayoutDatabaseCharts } from "../../../hooks/metrics/use-layout-database-charts/use-layout-database-charts";
import { useLayoutMetricGroups } from "../../../hooks/metrics/use-layout-metric-groups/use-layout-metric-groups";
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
  const { className, tree } = properties;

  // 🪝 Hooks
  // The shared open groups are read beside the metrics, so the stacks of the two stay shallow.
  const shared = useLayoutOpen();
  const read = properties.loadedMetrics;
  useRangeNavigation({
    anchor: properties.anchor,
    lastDay: properties.lastDay,
    onNavigationChange: properties.onNavigationChange,
    onRangeChange: properties.onRangeChange,
    timeZone: properties.timeZone,
  });
  // The loader read the tree; only the levels a group opens are read here, at the top, so the stack of a read stays shallow beneath the layout.
  const levels = useGroupLevels(tree, shared.read, shared.prune);
  useLayoutSync({ levels, open: shared, query: tree?.query });

  const grouped = useLayoutMetricGroups(levels, {
    open: shared,
    sort: properties.sort,
  });
  const { charts, isEmpty, open, readError, toggle } = useLayoutDatabaseCharts(
    properties,
    { grouped, levels, read },
  );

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
      className={className}
      data-testid="layout-database-charts"
    >
      {isEmpty ? null : (
        <LayoutGroupsError
          error={readError}
          onRetry={levels.retry}
          subject="charts"
        />
      )}
      {isEmpty ? (
        <ChartsNotice />
      ) : (
        <div className="grid h-full grid-cols-1 content-start gap-4 overflow-y-auto p-4 lg:grid-cols-2">
          {chartList}
        </div>
      )}
    </div>
  );
}
