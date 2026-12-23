import type { COVERED_PERIODS } from "./grouping.constants";

// 🏷️ Types

/** A period a During field groups by. */
export type CoveredPeriod = (typeof COVERED_PERIODS)[number];

/** A grouping level: its field, and tags or a depth. */
export interface EventGroupLevel {
  depth?: number | undefined;
  field: string;
  /** The tag whose children the level groups by, in place of the root's own. */
  parent?: string | undefined;
  tags: string[];
}

/** Unvalidated grouping level input. */
export interface EventGroupLevelInput {
  depth?: null | number;
  field: string;
  parent?: null | string;
  tags?: null | string[];
}

/** What a group is named and ranked by. */
export interface GroupHeading {
  /** The group's own key, or null for the events with no value at its level. */
  key: null | string;
  label: string;
  /** What orders the group among its siblings by default. */
  rank: string;
}
