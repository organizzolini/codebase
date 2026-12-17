import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";

// 🏷️ Types

/**
 * The days a month draws, by week, and its own ends.
 */
export interface MonthGrid {
  firstDay: string;
  lastDay: string;
  weeks: string[][];
}

/** The month's events by day, whole week and whole month. */
export interface MonthIndex {
  allMonth: CalendarEventRecord[];
  byDay: Map<string, CalendarEventRecord[]>;
  byWeek: Map<string, CalendarEventRecord[]>;
}
