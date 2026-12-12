import type { QuerySortLevel } from "../../../sort-strip/sort-strip.types";
import type { CalendarEventRecord } from "../data-loader/calendar-records.types";

// 🏷️ Types

/**
 * A cell's group: its events and its pill's color.
 */
export interface CalendarEventGroup extends CalendarGroupReference {
  /**
   * The group's color: its tag's own in the color scheme, else the one most of its events share; none when uncolored.
   */
  color: string | undefined;
  events: CalendarEventRecord[];
  /**
   * What orders the group among its siblings by tag: its tag's path.
   */
  rank: string;
}

/**
 * One group's events as gathered, with its sort rank.
 */
export interface CalendarGroupBucket {
  events: CalendarEventRecord[];
  order: number;
  rank: string;
  ref: CalendarGroupReference;
}

/**
 * Names a group: its id, its tag's id, and label.
 */
export interface CalendarGroupReference {
  id: string;
  /**
   * The tag's id, or null for the events that have no group.
   */
  key: null | string;
  label: string;
}

/**
 * The default roots, and whether a sort orders the events.
 */
export interface CellGroupOrdering {
  /**
   * The sorts that measure a group, such as count; the cell orders them.
   */
  aggregates: readonly QuerySortLevel[];
  /**
   * Whether the API ordered the events, so groups keep their order.
   */
  isSorted: boolean;
  /**
   * Each root's place in order, default ones first; the first key when absent.
   */
  roots: ReadonlyMap<string, number> | undefined;
}

/**
 * The groups nested in a group, and their level.
 */
export interface SubGroups {
  groups: CalendarEventGroup[];
  level: number;
}
