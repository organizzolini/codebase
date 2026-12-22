import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * A time more than the limit stand side by side.
 */
export interface CrowdedTime {
  end: number;
  start: number;
}

/**
 * An event and the time it is drawn over.
 */
export interface DrawnEvent {
  end: number;
  event: CalendarEventRecord;
  start: number;
}

/**
 * What find stretches gives.
 */
export interface UseFindStretchesResult {
  /**
   * Splits events, in order of start, into crowded stretches and the rest.
   */
  findStretches: (
    events: readonly CalendarEventRecord[],
    limit: number,
  ) => {
    quiet: CalendarEventRecord[];
    stretches: ReadonlySet<CalendarEventRecord>[];
  };
}
