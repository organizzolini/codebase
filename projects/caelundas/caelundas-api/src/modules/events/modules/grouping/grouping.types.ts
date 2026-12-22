import type { MetricValueEntity } from "../../../metrics/metrics.entities";
import type { COVERED_PERIODS } from "./grouping.constants";
import type { GraphQLData } from "@codebase/interface";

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

/** What a group's events measure. */
export interface GroupMeasures {
  /** How many distinct events the group holds. */
  count: number;
  /** The whole minutes of its events, summed. */
  duration: number;
  /** The earliest end, in epoch milliseconds. */
  end: number;
  /** For each tag a sort reads, the least place of its events' tags. */
  places: ReadonlyMap<string, number>;
  /** The values the sort reads, by metric slug. */
  sortValues: ReadonlyMap<string, null | number>;
  /** The earliest start, in epoch milliseconds. */
  start: number;
  /** The values the group answers with. */
  values: GraphQLData<MetricValueEntity>[];
}

/** A first-level group of a grouping. */
export type GroupNode = GroupHeading & GroupMeasures;
