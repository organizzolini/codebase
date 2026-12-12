import type { DateRange, EventFilterGroup } from "../filtering/filtering.types";
import type { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { EventSelection } from "../selecting/selecting.types";
import type { SortLevel } from "../sorting/sorting.types";
import type { TagIndex } from "../tags/tags.types";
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
