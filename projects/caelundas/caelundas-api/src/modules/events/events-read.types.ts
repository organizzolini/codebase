import type { DateRange } from "../filtering/filtering.types";
import type { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import type { EventGroupLevel, GroupNode } from "../grouping/grouping.types";
import type { SortLevel } from "../sorting/sorting.types";
import type { TagIndex } from "../tags/tags.types";
import type { EventRecord } from "./events.types";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** Which events to read: those touching local days; all when empty. */
export interface EventsRange {
  dates?: DateRange | null | undefined;
}

/** What an events read adds to its range and filter. */
export interface EventsReadOptions {
  /** The levels to read each event's group keys for. */
  grouping?: readonly EventGroupLevel[];
  index: TagIndex;
}

/** The events of a read in the sort's order, and the tree of groups they fall in. */
export interface OrderedEvents {
  events: EventRecord[];
  groups: GroupNode[];
}

/** What an ordered read takes: the grouping, the sort, and whether to build the tree. */
export interface OrderedReadOptions {
  grouping: SanitizedGrouping;
  index: TagIndex;
  sort: readonly SortLevel[];
  /** Whether to build the group tree beside the events; the tree is empty otherwise. */
  withGroups: boolean;
}

/** A grouping after it is sanitized: its levels, and the color level last. */
export interface SanitizedGrouping {
  colorBy?: GraphQLData<EventGroupLevelEntity> | null | undefined;
  levels?: GraphQLData<EventGroupLevelEntity>[] | null | undefined;
}
