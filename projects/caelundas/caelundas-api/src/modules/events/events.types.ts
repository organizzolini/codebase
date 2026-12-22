import type { DateRange } from "../filtering/filtering.types";
import type { TagIndex } from "../tags/tags.types";
import type { CalendarEventEntity } from "./events.entities";
import type {
  EventGroupKey,
  EventGroupLevel,
} from "./modules/grouping/grouping.types";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** Count, earliest and latest start, and busiest zone of the whole dataset; null starts when all are open. */
export interface DatasetSummary {
  count: number;
  firstStart: Date | null;
  lastStart: Date | null;
  timezone: string;
}

/** An event with what filters, groups and metrics read of it. */
export interface EventRecord extends GraphQLData<CalendarEventEntity> {
  /** The tags it carries and every tag above them. */
  allTagIds: ReadonlySet<string>;
  /** The tags put directly on it. */
  directTagIds: readonly string[];
  /** Whole minutes from start to end; null when either edge is open. */
  durationMinutes: null | number;
  /** When it ends; null when the span is open at the end. */
  end: Date | null;
  /** The local day it ends on, as YYYY-MM-DD, or `infinity`, which sorts after every day. */
  endLocalDay: string;
  /** The hour it ends in, in its own zone; null when the end is open. */
  endLocalHour: null | number;
  /** Group keys annotated per grouping level for tree construction. */
  groups: EventGroupKey[][];
  name: string;
  /** When it starts; null when the span is open at the start. */
  start: Date | null;
  /** The local day it starts on, as YYYY-MM-DD, or `-infinity`, which sorts before every day. */
  startLocalDay: string;
  /** The hour it starts in, in its own zone; null when the start is open. */
  startLocalHour: null | number;
}

/** The span and dominant timezone of the whole dataset. */
export interface EventsDataset {
  count: number;
  end: Date | null;
  start: Date | null;
  timezone: string;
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
