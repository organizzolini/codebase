import type { MetricDescriptor } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

// 🏷️ Types

/**
 * The compact formatter a component calls for each value it draws.
 */
export interface UseCompactMetricFormatResult {
  formatMetricValueCompact: (
    metric: Readonly<MetricDescriptor>,
    value: null | number,
    timeZone?: string,
  ) => string;
  // TODO: Declare what the hook returns.
}
