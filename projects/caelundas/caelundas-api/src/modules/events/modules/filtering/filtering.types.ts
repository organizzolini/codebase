import type { EventRecord } from "../calendar-events/calendar-events.types";

// 🏷️ Types

/** The local days a date filter spans, first and last, as YYYY-MM-DD. */
export type DateRange = readonly [string, string];

/**
 * Conditions and nested groups joined under one combinator, validated.
 */
export interface EventFilterGroup {
  combinator: "and" | "or";
  groups: EventFilterGroup[];
  rules: EventFilterRule[];
}

/**
 * One validated condition of a filter.
 */
export interface EventFilterRule {
  negated: boolean;
  operator: string;
  path: string[];
  values: string[];
}

/** Whether an event meets a filter. */
export type EventPredicate = (event: EventRecord) => boolean;

/** A number comparison; neq and not-between are negated, flipping it. */
export interface NumberCondition {
  negated: boolean;
  test: (value: number) => boolean;
}
