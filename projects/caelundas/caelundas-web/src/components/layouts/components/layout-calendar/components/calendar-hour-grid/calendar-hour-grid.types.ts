import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { DrawnPlace } from "../../hooks/use-place-opening/use-place-opening.types";
import type { GridGeometry } from "./hooks/use-grid-geometry/use-grid-geometry.types";
import type { EventCalendarSegment } from "@codebase/presentation";

// 🏷️ Types

/**
 * What every part of the hour grid draws its rows from.
 */
export interface CalendarGridPartProperties {
  days: readonly HourDay[];
  geometry: GridGeometry;
  /**
   * Gives the line that ends a column.
   */
  getEdge: (isLast: boolean) => string;
  window: GridWindow;
}

/**
 * Where a cell starts past the labels, and its width, in pixels.
 */
export interface GridSpan {
  id: string;
  start: number;
  width: number;
}

/**
 * The stretch of the rows drawn, in pixels past the hour labels.
 */
export type GridWindow = readonly [from: number, to: number];

/**
 * A column of hours: a group's share of a day, or all.
 */
export interface HourColumn {
  day: string;
  /**
   * The events running through the day, which its all-day cell lists.
   */
  events: readonly CalendarEventRecord[];
  /**
   * Its group at each facet, outermost first; none for a whole day.
   */
  groups: readonly EventGroupNode[];
  id: string;
  isLast: boolean;
  /**
   * The most events side by side.
   */
  lanes: number;
  segments: readonly EventCalendarSegment<CalendarEventRecord>[];
}

/**
 * A day of the hour grid and its columns, one at least.
 */
export interface HourDay extends DrawnPlace {
  columns: readonly HourColumn[];
  /**
   * The day's midnight in the calendar's zone.
   */
  date: Date;
  day: string;
}
