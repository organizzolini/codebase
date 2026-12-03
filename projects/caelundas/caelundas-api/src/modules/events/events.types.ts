import type { EventGroupLevel } from "../grouping/grouping.types";

// 🏷️ Types

/** What an events read adds to its period and filter. */
export interface EventsReadOptions {
  /** The levels to read each event's group keys for. */
  grouping?: readonly EventGroupLevel[];
}
