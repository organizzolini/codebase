import type { CalendarEventEntity } from "./events.entities";
import type { SortLevel } from "./modules/calendar-events/modules/sorting/sorting.types";
import type {
  DateRange,
  EventFilterGroup,
} from "./modules/filtering/filtering.types";
import type { EventGroupLevelEntity } from "./modules/grouping/grouping.entities";
import type {
  EventGroupLevel,
  GroupNode,
} from "./modules/grouping/grouping.types";
import type { Page } from "./modules/paging/paging.types";
import type { EventSelection } from "./modules/selecting/selecting.types";
import type { TagIndex } from "./modules/tags/tags.types";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** An event with what filters, groups and metrics read of it. */
export interface EventRecord extends GraphQLData<CalendarEventEntity> {
  /** The tags it carries and every tag above them. */
  allTagIds: ReadonlySet<string>;
  /** The tags put directly on it. */
  directTagIds: readonly string[];
  durationMinutes: number;
  end: Date;
  /** The local day it ends on, as YYYY-MM-DD. */
  endLocalDay: string;
  /** The hour it ends in, in its own zone. */
  endLocalHour: number;
  name: string;
  start: Date;
  /** Instant when it starts where it ends, else Duration. */
  temporality: "Duration" | "Instant";
}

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

/** What a list query asks for, each part cleaned. */
export interface ReadQuery {
  cleanGrouping: {
    colorBy: GraphQLData<EventGroupLevelEntity> | null;
    levels: GraphQLData<EventGroupLevelEntity>[] | null | undefined;
  };
  filter: EventFilterGroup | null;
  levels: SortLevel[];
  range: EventsRange;
  selection: EventSelection;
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
