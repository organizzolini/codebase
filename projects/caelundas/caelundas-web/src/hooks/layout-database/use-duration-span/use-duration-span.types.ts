import type { DurationSpanOptions } from "../../../components/layouts/layout-database-metrics/components/calendar-metrics-span/calendar-metrics-span.types";

// 🏷️ Types

/**
 * What duration span gives.
 */
export interface UseDurationSpanResult {
  /**
   * A duration in minutes as its units, largest first.
   */
  formatDurationSpan: (
    minutes: number,
    options?: Readonly<DurationSpanOptions>,
  ) => string;
}
