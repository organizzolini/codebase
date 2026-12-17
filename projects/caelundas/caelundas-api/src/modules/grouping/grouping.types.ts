import type { EventRecord } from "../events/events.types";
import type { DateRange } from "../filtering/filtering.types";
import type { TagIndex } from "../tags/tags.types";
import type { EventGroupKeyEntity } from "./event-group-key.entities";
import type { COVERED_PERIODS } from "./grouping.constants";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** How a column's cells read an event: zone times, tag graph. */
export interface CellReader {
  format: Intl.DateTimeFormat;
  index: TagIndex;
}

/** A period a During field groups by. */
export type CoveredPeriod = (typeof COVERED_PERIODS)[number];

/** How many events of a group fall on one local day. */
export interface DayCount {
  count: number;
  /** The day, as YYYY-MM-DD in the events' own zone. */
  day: string;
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
  events: EventRecord[];
  groupKey: GraphQLData<EventGroupKeyEntity> | null;
}

/** How a group is named. */
export interface GroupLabels {
  /** Writes a derived key as its heading. */
  format: (field: string, key: string) => string;
  /** Each tag's key by its id. */
  keys?: ReadonlyMap<string, string> | undefined;
  /** Tag ids and their names, for a "No ..." group's label. */
  names: ReadonlyMap<string, string>;
}

/** One parent's children, or the top level, as the depth allows. */
export interface GroupLevel {
  nodes: GroupNode[];
  /** The parent's id, or null for the top level. */
  parent: null | string;
}

/** What splitting a parent into one level's groups reads of the level. */
export interface GroupLevelContext extends GroupLabels {
  index: number;
  level: EventGroupLevel;
}

/** A group of a grouping's tree, with its events. */
export interface GroupNode {
  children: GroupNode[];
  /** How many distinct events the group holds. */
  count: number;
  /** Days the group stands for; absent with no During ancestor. */
  days?: DateRange;
  events: EventRecord[];
  /** Whether the group has children in the full tree. */
  hasChildren: boolean;
  /** Unique in the tree: the keys of its ancestors and its own. */
  id: string;
  /** The group's own key, or null for the events with no value at its level. */
  key: null | string;
  label: string;
  /** The group's depth in the tree: 0 at the top. */
  level: number;
  /** What orders the group among its siblings by default. */
  rank: string;
  /** The group's tag path; null for a "No ..." group, undefined at the top. */
  tagPath?: null | string;
}

/** The days and tag path a group's children are limited to. */
export interface GroupScope {
  /** The parent's days, which a During key must reach. */
  days: DateRange | undefined;
  /** The tag path a scoped level's keys lie beneath. */
  within: string | undefined;
}
