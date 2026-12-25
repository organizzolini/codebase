import { LayoutDatabaseCharts } from "./components/layout-database-charts/layout-database-charts";
import { LayoutDatabaseTotals } from "./components/layout-database-totals/layout-database-totals";
import { MetricsPending } from "./components/metrics-pending/metrics-pending";

import type { MetricLayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { LoadedMetrics } from "./hooks/use-metric-values/calendar-metrics.types";
import type { MetricLayoutProperties } from "./layout-database-metrics.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A metric layout's properties, defaulting the metrics, and the layout to draw.
 */
export interface LayoutDatabaseMetricsProperties extends Omit<
  MetricLayoutProperties,
  "compare" | "loadedMetrics"
> {
  className?: string;
  /**
   * Whether to also measure the period before; not when absent.
   */
  compare?: boolean | undefined;
  layout: MetricLayoutName;
  /**
   * What the load read; none until it lands.
   */
  loadedMetrics: LoadedMetrics | null;
}

// 🧩 Component

/**
 * Renders the Charts or the Totals the layout names, over the days, filter, grouping and metrics, once the load is in.
 */
export function LayoutDatabaseMetrics(
  properties: Readonly<LayoutDatabaseMetricsProperties>,
): ReactNode {
  const {
    className,
    compare = false,
    layout,
    loadedMetrics,
    ...rest
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (loadedMetrics === null) {
    return (
      <MetricsPending
        {...(className === undefined ? {} : { className })}
        layout={layout}
      />
    );
  }

  // 🎨 Markup
  const shared = { ...rest, className: "h-full", compare, loadedMetrics };

  return (
    <div
      className={className}
      data-testid="layout-database-metrics"
    >
      {layout === "charts" ? (
        <LayoutDatabaseCharts {...shared} />
      ) : (
        <LayoutDatabaseTotals {...shared} />
      )}
    </div>
  );
}
