import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { CalendarGroupReference } from "../../../../../../hooks/use-pill/calendar-groups.types";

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
   * Each group's color by its attribute, which a cluster is drawn in; the first event's when absent.
   */
  colors?: ReadonlyMap<string, string> | undefined;
  /**
   * The first and last day the layout shows, as `YYYY-MM-DD`.
   */
  firstDay: string;
  /**
   * The group an event merges in; only events of one group merge.
   */
  groupOf: (event: CalendarEventRecord) => CalendarGroupReference;
  lastDay: string;
  /**
   * The most events side by side before merging; none when the layout merges nothing.
   */
  limit: number | undefined;
  timeZone: string;
}
