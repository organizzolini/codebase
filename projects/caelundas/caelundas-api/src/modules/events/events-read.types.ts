import type { DateRange } from "../filtering/filtering.types";
import type { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import type { EventGroupLevel, GroupNode } from "../grouping/grouping.types";
import type { Page } from "../paging/paging.types";
import type { EventSelection } from "../selecting/selecting.types";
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

/** The events of a read in sort order, and their group tree. */
export interface OrderedEvents {
  events: EventRecord[];
  groups: GroupNode[];
}

/** An ordered read's grouping, sort, and whether to build the tree. */
export interface OrderedReadOptions {
  grouping: SanitizedGrouping;
  index: TagIndex;
  sort: readonly SortLevel[];
  /** Whether to build the group tree beside the events; the tree is empty otherwise. */
  withGroups: boolean;
}

/** A sanitized grouping: its levels, and the color level last. */
export interface SanitizedGrouping {
  colorBy?: GraphQLData<EventGroupLevelEntity> | null | undefined;
  levels?: GraphQLData<EventGroupLevelEntity>[] | null | undefined;
}

/** A paged query's cleaned pieces and its ordered events. */
export interface SanitizedRead {
  index: TagIndex;
  ordered: OrderedEvents;
  page: Page;
  selection: EventSelection;
}

/** What a sanitized read takes beyond the query. */
export interface SanitizedReadOptions {
  /** Whether to build the group tree even when the page is flat. */
  groupsRequired: boolean;
}
