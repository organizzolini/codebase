import type { EventRecord } from "../events/events.types";
import type { EventFilterCombinator } from "./event-filter-combinator.entities";
import type { FilterOperator } from "./event-filter-rule.entities";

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

/** Conditions and nested groups joined under one combinator. */
export interface EventFilterGroupInput {
  combinator: EventFilterCombinator;
  groups?: EventFilterGroupInput[] | null;
  rules?: EventFilterRuleInput[] | null;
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

/** One condition of a filter before parsing. */
export interface EventFilterRuleInput {
  filterOperator: FilterOperator;
  negated?: boolean | null;
  path: string[];
  values?: null | string[];
}

/** Whether an event meets a filter. */
export type EventPredicate = (event: EventRecord) => boolean;

/** A number comparison; neq and not-between are negated, flipping it. */
export interface NumberCondition {
  negated: boolean;
  test: (value: number) => boolean;
}

/** A parsed time key and the value or date range it tests. */
export type ParsedTimeKey =
  | { bucket: string; edge: "start"; period: "duration" }
  | { edge: "end" | "start"; period: "hour"; value: number }
  | { edge: "end" | "start"; period: "weekday"; value: number }
  | {
      edge: TimeEdge;
      period: "day" | "month" | "week" | "year";
      range: DateRange;
    };

/** Which event edge a time key tests: start, end, or covered span. */
export type TimeEdge = "during" | "end" | "start";
