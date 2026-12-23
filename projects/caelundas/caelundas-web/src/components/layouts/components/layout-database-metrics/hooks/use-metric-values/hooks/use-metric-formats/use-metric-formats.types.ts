import type { MetricValue } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What metric formats gives.
 */
export interface UseMetricFormatsResult {
  /**
   * One metric's value among a group's or the total's, or nothing.
   */
  findMetricValue: (
    values: readonly MetricValue[],
    slug: string,
  ) => MetricValue | undefined;
  /**
   * A change in percent as text with its sign.
   */
  formatChangePercent: (percent: null | number) => string;
  /**
   * An instant as a date and time in a zone.
   */
  formatInstant: (epochMilliseconds: number, timeZone: string) => string;
  /**
   * A change as a percent of the previous value.
   */
  toChangePercent: (delta: number, previous: number) => null | number;
}
