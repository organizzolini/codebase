import type { DateRange, EventFilterGroup } from "../filtering/filtering.types";
import type { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { TagIndex } from "../tags/tags.types";
import type { CalendarEventEntity } from "./events.entities";
import type { EventSelection } from "./modules/selecting/selecting.types";
import type { SortLevel } from "./modules/sorting/sorting.types";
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
