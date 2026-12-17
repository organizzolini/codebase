import { useMetricCatalog } from "../../../hooks/metrics/use-metric-catalog/use-metric-catalog";
import { LayoutDatabaseCharts } from "../layout-database-charts/layout-database-charts";
import { LayoutDatabaseTotals } from "../layout-database-totals/layout-database-totals";

import { MetricsPending } from "./components/metrics-pending/metrics-pending";

import type { MetricLayoutName } from "../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { LoadedMetrics } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-metrics.types";
import type { MetricLayoutProperties } from "./metrics-layout.types";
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
 * Renders the Charts or the Totals the layout names, over the days, filter, grouping and metrics, once catalog and load are in.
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
  const { error, retry, status } = useMetricCatalog();

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (status !== "ready" || loadedMetrics === null) {
    return (
      <MetricsPending
        className={className}
        error={error}
        isLoading={status !== "error"}
        layout={layout}
        onRetry={retry}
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
