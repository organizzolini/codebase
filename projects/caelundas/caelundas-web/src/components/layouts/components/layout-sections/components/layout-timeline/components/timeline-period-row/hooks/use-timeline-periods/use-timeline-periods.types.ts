import type { TimelineScale } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * A month, half or year above the timeline's dates.
 */
export interface TimelinePeriod {
  label: string;
  /**
   * How much of the days shown it covers, in milliseconds.
   */
  length: number;
}

/**
 * The days the timeline shows, and their scale.
 */
export interface UseTimelinePeriodsProperties {
  range: Readonly<{ end: Date; start: Date }>;
  scale: TimelineScale;
  timeZone: string;
}

/**
 * What the timeline's periods give.
 */
export interface UseTimelinePeriodsResult {
  /**
   * Widest first; none for a day, already named above its hours.
   */
  rows: TimelinePeriod[][];
}
