import type { DateRange } from "../filtering/filtering.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { TagIndex } from "../tags/tags.types";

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
