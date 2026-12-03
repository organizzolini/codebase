import type { EVENT_COLUMNS } from "./selecting.constants";

// 🏷️ Types

/** A column an event has that a selection may name. */
export type EventColumn = (typeof EVENT_COLUMNS)[number];

/** A selection, checked. */
export interface EventSelection {
  /** The columns wanted; null for every one. */
  columns: null | readonly EventColumn[];
  /** The paths of the tags wanted, each keeping the tags beneath it; null for every tag. */
  tagPaths: null | readonly string[];
}
