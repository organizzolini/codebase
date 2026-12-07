import type { EventRecord } from "../events/events.types";
import type { EventGroupKeyEntity } from "./event-group-key.entities";
import type { EventGroupNodeEntity } from "./event-group-node.entities";

// 🏷️ Types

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
  groupKey: EventGroupKeyEntity | null;
}

/** How a group is named. */
export interface GroupLabels {
  /** Writes a derived key as its heading. */
  format: (field: string, key: string) => string;
  /** Tag ids and their names, for a "No ..." group's label. */
  names: ReadonlyMap<string, string>;
}

/** What splitting a parent into one level's groups reads of the level. */
export interface GroupLevelContext extends GroupLabels {
  index: number;
  level: EventGroupLevel;
}

/** A group of the tree a grouping makes, with the events it holds. */
export interface GroupNode extends EventGroupNodeEntity {
  children: GroupNode[];
  /** How many distinct events the group holds. */
  count: number;
  events: EventRecord[];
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
