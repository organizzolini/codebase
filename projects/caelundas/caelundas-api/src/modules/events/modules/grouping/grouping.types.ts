// 🏷️ Types

/** A grouping facet: its field, and the attributes it picks. */
export interface EventGroupFacet {
  attributes: string[];
  field: string;
}

/** Unvalidated grouping facet input. */
export interface EventGroupFacetInput {
  attributes?: null | string[];
  field: string;
}

/** What a group is named and ranked by. */
export interface GroupHeading {
  /** The group's own key, or null for the events with no value at its facet. */
  key: null | string;
  label: string;
  /** What orders the group among its siblings by default. */
  rank: string;
}
