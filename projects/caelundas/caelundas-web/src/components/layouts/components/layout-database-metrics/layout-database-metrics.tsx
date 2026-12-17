import { LayoutDatabaseCharts } from "./components/layout-database-charts/layout-database-charts";
import { LayoutDatabaseTotals } from "./components/layout-database-totals/layout-database-totals";
import { MetricsPending } from "./components/metrics-pending/metrics-pending";
import { useMetricCatalog } from "./hooks/use-metric-catalog/use-metric-catalog";
import { useMetricOptions } from "./hooks/use-metric-options/use-metric-options";

import type { MetricLayoutName } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { MetricLayoutProperties } from "./layout-database-metrics.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A metric layout's properties, defaulting the metrics, and the layout to draw.
 */
export interface LayoutDatabaseMetricsProperties extends Omit<
  MetricLayoutProperties,
  "compare" | "metrics"
> {
  className?: string;
  /**
   * Whether to also measure the period before; not when absent.
   */
  compare?: boolean | undefined;
  layout: MetricLayoutName;
  /**
   * The metric slugs to measure, first first; the layout's defaults when absent.
   */
  metrics?: readonly string[] | undefined;
}

// 🧩 Component

/**
 * Renders the Charts or the Totals, the one the layout names, over the same days, filter, grouping and metrics, once the catalog is read.
 */
export function LayoutDatabaseMetrics(
  properties: Readonly<LayoutDatabaseMetricsProperties>,
): ReactNode {
  const { className, compare = false, layout, metrics, ...rest } = properties;

  // 🪝 Hooks
  const { resolveMetrics } = useMetricOptions();
  const { catalog, error, retry, status } = useMetricCatalog();

  // 🏗 Setup
  const shared = {
    ...rest,
    className: "h-full",
    compare,
    metrics: resolveMetrics(catalog, layout, metrics),
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (status !== "ready") {
    return (
      <MetricsPending
        {...(className === undefined ? {} : { className })}
        error={error}
        isLoading={status === "loading"}
        layout={layout}
        onRetry={retry}
      />
    );
  }

  // 🎨 Markup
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
