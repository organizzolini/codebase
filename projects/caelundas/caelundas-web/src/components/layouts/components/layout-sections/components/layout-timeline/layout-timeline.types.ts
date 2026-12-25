import type { LoadedGroup } from "../../../../../calendar-frame/events-api.types";
import type { TimelineBar } from "./components/event-timeline/event-timeline.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🏷️ Types

/**
 * A group still to lay out, and where its rows go.
 */
export interface PendingGroup {
  group: LoadedGroup;
  /**
   * The rows the group's own rows join, and the id they are scoped under.
   */
  parent: { children: GanttResource[]; id: string };
}

/**
 * Laid-out rows: their colors, counts, and group details, by id.
 */
export interface RowLayout {
  /**
   * Each group node's color by node id; none when colors are off.
   */
  colors: ReadonlyMap<string, string>;
  /**
   * How many distinct events each row holds, by id.
   */
  counts: Map<string, number>;
  groups: Map<string, TimelineGroup>;
  /**
   * The rows standing in for a group's contents while they load.
   */
  placeholders: Set<string>;
}

/**
 * What a group row knows: its color, attribute, and level.
 */
export interface TimelineGroup {
  color?: string | undefined;
  /**
   * Whether the group holds the events with no value at its level.
   */
  fallback: boolean;
  /**
   * The group's attribute id; null for a fallback.
   */
  key: null | string;
  level: number;
}

/**
 * The timeline's rows and bars, with each row's event count.
 */
export interface TimelineRows {
  counts: ReadonlyMap<string, number>;
  events: GanttEvent<TimelineBar>[];
  /**
   * The group rows by id; the rows holding bars, lanes and the one ungrouped row are not here.
   */
  groups: ReadonlyMap<string, TimelineGroup>;
  /**
   * The placeholder rows' ids: no count, group or bar of their own.
   */
  placeholders: ReadonlySet<string>;
  resources: GanttResource[];
}
