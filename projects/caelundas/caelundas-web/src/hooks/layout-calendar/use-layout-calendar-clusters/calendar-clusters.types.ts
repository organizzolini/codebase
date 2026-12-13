import type { CalendarGroupReference } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * Events to draw after merging, and each merge's members.
 */
export interface ClusteredEvents {
  /**
   * The events to draw: those that stay as they are and one stand-in for
   * each cluster.
   */
  events: CalendarEventRecord[];
  /**
   * The group each stand-in is of, by the stand-in's id.
   */
  groups: ReadonlyMap<string, CalendarGroupReference>;
  /**
   * The events behind each stand-in, by the stand-in's id.
   */
  members: ReadonlyMap<string, readonly CalendarEventRecord[]>;
}

/**
 * What decides which events are merged, and where.
 */
export interface ClusterOptions {
  /**
   * Each group's color by its tag, which a cluster is drawn in; the first event's when absent.
   */
  colors?: ReadonlyMap<string, string> | undefined;
  enabled: boolean;
  /**
   * The first and last day the layout shows, as `YYYY-MM-DD`.
   */
  firstDay: string;
  /**
   * Minutes apart that events in a day may start and still cluster; layouts with room keep it short.
   */
  gapMinutes: number;
  /**
   * The groups an event falls in, none for the events with no group; only events of one group merge.
   */
  groupsOf: (event: CalendarEventRecord) => readonly CalendarGroupReference[];
  lastDay: string;
  /**
   * The fewest events that make a cluster; fewer are left as they are, so a
   * layout with room merges only what would crowd it.
   */
  minimum: number;
  timeZone: string;
}

/**
 * How close, and how many, events must be to merge.
 */
export type ClusterTuning = Pick<ClusterOptions, "gapMinutes" | "minimum">;
