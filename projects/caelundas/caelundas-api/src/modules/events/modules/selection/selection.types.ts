import type { EVENT_COLUMNS } from "./selection.constants";

// 🏷️ Types

/** A column an event has that a selection may name. */
export type EventColumn = (typeof EVENT_COLUMNS)[number];

/** A selection, checked. */
export interface EventSelection {
  /** The paths of the attributes wanted, each keeping the attributes beneath it; null for every attribute. */
  attributePaths: null | readonly string[];
  /** The columns wanted; null for every one. */
  columns: null | readonly EventColumn[];
}

/** Unvalidated column and attribute selection input. */
export interface EventSelectionInput {
  attributes?: null | string[];
  columns?: null | string[];
}
