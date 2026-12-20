import { LayoutDatabaseCharts } from "./components/layout-database-charts/layout-database-charts";
import { LayoutDatabaseTotals } from "./components/layout-database-totals/layout-database-totals";
import { MetricsPending } from "./components/metrics-pending/metrics-pending";
import { useMetricCatalog } from "./hooks/use-metric-catalog/use-metric-catalog";

import type { LoadedMetrics } from "../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.types";
import type { MetricLayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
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
        {...(className === undefined ? {} : { className })}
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
