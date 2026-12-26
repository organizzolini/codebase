import type { AttributeIndex } from "../attributes/attributes.types";
import type {
  EVENT_FILTER_COMBINATORS,
  FILTER_OPERATORS,
} from "./filtering.constants";
import type { DATE_PERIODS } from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";

// 🏷️ Types

/** A period that covers days. */
export type DatePeriod = (typeof DATE_PERIODS)[number];

/** The local days a date filter spans, first and last, as YYYY-MM-DD. */
export type DateRange = readonly [string, string];

/** One of the ways a group joins its conditions. */
export type EventFilterCombinator =
  (typeof EVENT_FILTER_COMBINATORS)[keyof typeof EVENT_FILTER_COMBINATORS];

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

/** The operator a filter rule compares with. */
export type FilterOperator =
  (typeof FILTER_OPERATORS)[keyof typeof FILTER_OPERATORS];

/** What attribute rules compile against. */
export interface FilterScope {
  readonly index: AttributeIndex;
  /** A condition on `calendar_events b`, ANDed with the filter. */
  readonly window?: string;
}

/** A number comparison; neq and not-between are negated, flipping it. */
export interface NumberCondition {
  negated: boolean;
  /** The one number compared with, or the range's two ends. */
  operands: readonly [number, number] | readonly [number];
  test: (value: number) => boolean;
}

/** A parsed time key and the value or date range it tests. */
export type ParsedTimeKey =
  | { edge: TimeEdge; period: "hour"; value: number }
  | { edge: TimeEdge; period: "weekday"; value: number }
  | { edge: TimeEdge; period: DatePeriod; range: DateRange };

/** Which event edge a time key tests. */
export type TimeEdge = "end" | "start";
