import type { EventMetricsData } from "../../../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { EventMetricsInput } from "../../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * Remembers the metrics read for a window and zones a day.
 */
export interface UseMetricsMemoryResult {
  /**
   * Forgets the answer kept for an input.
   */
  forgetEventMetrics: (key: string) => void;
  /**
   * The API's input a cache key was written from.
   */
  parseMetricsKey: (key: string) => EventMetricsInput;
  /**
   * Keeps a read under its input key as the most recent.
   */
  rememberEventMetrics: (key: string, read: Promise<EventMetricsData>) => void;
  /**
   * What a read failed with, as an error.
   */
  toError: (thrown: unknown) => Error;
  /**
   * The instant a calendar day, as `YYYY-MM-DD`, begins in a zone.
   */
  toZonedMidnight: (day: string, timeZone: string) => Date;
  // TODO: Declare what the hook returns.
}
