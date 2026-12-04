import type {
  MetricDescriptor,
  MetricValue,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

// 🏷️ Types

/**
 * Writes a metric's value, and how it moved, as text by its unit.
 */
export interface UseMetricFormatResult {
  /**
   * One metric's value among a group's or the total's, or nothing when it was not asked for.
   */
  findMetricValue: (
    values: readonly MetricValue[],
    slug: string,
  ) => MetricValue | undefined;
  /**
   * A metric's number as text, by its unit: separated counts, a span of time, a percent, or a date and time in the zone.
   */
  formatMetricValue: (
    metric: Readonly<MetricDescriptor>,
    value: null | number,
    timeZone?: string,
  ) => string;
  // TODO: Declare what the hook returns.
}
