import type { MetricFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What metric compact gives.
 */
export interface UseMetricCompactResult {
  /**
   * A metric's number in little room: durations as abbreviated spans.
   */
  formatMetricValueCompact: (
    metric: Readonly<MetricFieldsFragment>,
    value: null | number,
    timeZone?: string,
  ) => string;
}
