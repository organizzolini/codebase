import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { DrawnPlace } from "../../hooks/use-place-opening/use-place-opening.types";
import type { EventCalendarSegment } from "@codebase/presentation";
import type { CSSProperties } from "react";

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
 * Where every cell of every row is drawn.
 */
export interface GridGeometry {
  /**
   * Each column, in the order of the days' own.
   */
  columns: readonly GridSpan[];
  days: readonly GridSpan[];
  /**
   * The cells of each grouping facet's row, outermost first.
   */
  headings: readonly (readonly HeadingSpan[])[];
  /**
   * Each week's seven days as one.
   */
  weeks: readonly GridSpan[];
  width: number;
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
 * A style that also sets the custom properties its children read.
 */
export type GridStyle = CSSProperties &
  Readonly<Record<`--${string}`, number | string>>;

/**
 * The stretch of the rows drawn, in pixels past the hour labels.
 */
export type GridWindow = readonly [from: number, to: number];

/**
 * A group's cell over its columns, empty over a day of none.
 */
export interface HeadingSpan extends GridSpan {
  group: EventGroupNode | undefined;
  /**
   * Whether its day ends with it.
   */
  isLast: boolean;
}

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
