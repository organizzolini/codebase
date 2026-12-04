import type { MetricCatalog } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

// 🏷️ Types

/**
 * Lists the metrics the Charts draw: those a link names, without the dates, or the Charts' defaults.
 */
export interface UseChartMetricsResult {
  /**
   * The catalog the metrics come from.
   */
  catalog: MetricCatalog;
  /**
   * The slugs of the metrics to draw, in order.
   */
  metrics: readonly string[];
  // TODO: Declare what the hook returns.
}
