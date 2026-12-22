import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { ClusterOptions } from "../../../use-layout-calendar-clusters/calendar-clusters.types";

// 🏷️ Types

/**
 * The events of each day, by the day.
 */
export type Runs = Map<string, CalendarEventRecord[]>;

/**
 * What collect runs needs.
 */
export interface UseCollectRunsProperties {
  /**
   * Writes a date as the day it falls on in a time zone.
   */
  formatDate: (date: Date, timeZone: string) => string;
}

/**
 * What collect runs gives.
 */
export interface UseCollectRunsResult {
  /**
   * Sorts the events into each day's run, apart.
   */
  collectRuns: (
    events: readonly CalendarEventRecord[],
    options: ClusterOptions,
  ) => { kept: CalendarEventRecord[]; runs: Runs };
}
