import type { MetricValueFieldsFragment } from "../../../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What metric formats gives.
 */
export interface UseMetricFormatsResult {
  /**
   * One metric's value among a group's or the total's, or nothing.
   */
  findMetricValue: (
    values: readonly MetricValueFieldsFragment[],
    slug: string,
  ) => MetricValueFieldsFragment | undefined;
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
