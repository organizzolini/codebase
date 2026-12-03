import type { CalendarEventEntity } from "../events/modules/calendar-event/calendar-event.entities";
import type { EventGroupKeyEntity } from "./event-group-key.entities";

// 🏷️ Types

/** Select-list columns for a grouping, and its $n placeholder values. */
export interface CompiledEventGrouping {
  parameters: unknown[];
  /**
   * Starts with a comma, to follow a select list, or is empty for no levels.
   */
  sql: string;
}

/** Each level's source of keys, and the $n placeholder values they bind. */
export interface EventGroupingSources {
  parameters: unknown[];
  sources: string[];
}

/** A grouping level: its field, and tags or a depth. */
export interface EventGroupLevel {
  depth?: number | undefined;
  field: string;
  /** The tag whose children the level groups by, in place of the root's own. */
  parent?: string | undefined;
  tags: string[];
}

/** Events of one group, under the first key that named it. */
export interface GroupBucket {
  events: CalendarEventEntity[];
  groupKey: EventGroupKeyEntity | null;
}

/** What splitting a parent into one level's groups reads of the level. */
export interface GroupLevelContext {
  index: number;
  level: EventGroupLevel;
  /** Tag ids and their names, for a "No ..." group's label. */
  names: ReadonlyMap<string, string>;
}

/** A group of the tree a grouping makes, with the events it holds. */
export interface GroupNode {
  children: GroupNode[];
  /** How many distinct events the group holds. */
  count: number;
  events: CalendarEventEntity[];
  /** Unique in the tree: the keys of its ancestors and its own. */
  id: string;
  /** The group's own key, or null for the events with no value at its level. */
  key: null | string;
  label: string;
  /** What orders the group among its siblings by default. */
  rank: string;
  /** The group's tag path; null for a "No ..." group, undefined at the top. */
  tagPath?: null | string;
}

/** The SQL key of each period of one event time. */
export interface PeriodKeysSql {
  day: string;
  hour: string;
  month: string;
  quarter: string;
  week: string;
  weekday: string;
  year: string;
}
