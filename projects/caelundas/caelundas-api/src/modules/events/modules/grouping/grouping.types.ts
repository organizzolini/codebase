// 🏷️ Types

/** A grouping level: its field, and the attributes it picks. */
export interface EventGroupLevel {
  attributes: string[];
  field: string;
}

/** Unvalidated grouping level input. */
export interface EventGroupLevelInput {
  attributes?: null | string[];
  field: string;
}

/** What a group is named and ranked by. */
export interface GroupHeading {
  /** The group's own key, or null for the events with no value at its level. */
  key: null | string;
  label: string;
  /** What orders the group among its siblings by default. */
  rank: string;
}
