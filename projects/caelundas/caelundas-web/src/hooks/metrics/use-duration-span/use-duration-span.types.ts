import type { DurationSpanOptions } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.types";

// 🏷️ Types

/**
 * Writes a duration in minutes as its units, largest first.
 */
export interface UseDurationSpanResult {
  /**
   * A duration in minutes as its units, largest first, to the minute: `8 years, 11 months`; under a day, `3 h 20 min`.
   */
  formatDurationSpan: (
    minutes: number,
    options?: Readonly<DurationSpanOptions>,
  ) => string;
  // TODO: Declare what the hook returns.
}
