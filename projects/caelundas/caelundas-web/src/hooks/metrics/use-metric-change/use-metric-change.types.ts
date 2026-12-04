import type {
  MetricChange,
  MetricDescriptor,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

// 🏷️ Types

/**
 * Writes how a metric moved from the previous period: its change in units, its percent and its direction.
 */
export interface UseMetricChangeResult {
  /**
   * How a metric moved from the previous period: the change in its units, its percent, and its direction; nothing without a previous value.
   */
  formatMetricChange: (
    metric: Readonly<MetricDescriptor>,
    value: null | number,
    previous: null | number,
  ) => MetricChange;
  // TODO: Declare what the hook returns.
}
