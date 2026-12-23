import type { FilterOperator } from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "./event-filters.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Operators over a set of values: any of, or none of.
 */
export const DISCRETE_OPERATORS = {
  isAnyOf: "is_any_of",
  isNoneOf: "is_none_of",
} as const;

/**
 * Operators that compare a number: equality, orderings, and ranges.
 */
export const NUMBER_OPERATORS = {
  between: "between",
  eq: "eq",
  gt: "gt",
  gte: "gte",
  lt: "lt",
  lte: "lte",
  neq: "neq",
  notBetween: "not_between",
} as const;

/**
 * Operators that match part of a text.
 */
export const TEXT_OPERATORS = {
  contains: "contains",
  notContains: "not_contains",
} as const;

/**
 * Ids of fields derived from event columns, not tags.
 */
export const DERIVED_FIELD_IDS = {
  date: "date",
  durationMinutes: "duration-minutes",
  hour: "hour",
  text: "text",
  weekday: "weekday",
} as const;

/**
 * The filter fields that are no tag root.
 */
export const DERIVED_FIELD_ID_SET: ReadonlySet<string> = new Set(
  Object.values(DERIVED_FIELD_IDS),
);

/**
 * The builder's name for the tag editor.
 */
export const TAG_OPTIONS_EDITOR = "tag-options";

/**
 * The name the date field's editor is registered under with the builder.
 */
export const DATE_RANGE_EDITOR = "date-range";

/**
 * The weekdays from Sunday, each with the planet it is named for.
 */
export const WEEKDAYS: readonly (readonly [string, string])[] = [
  ["Sunday", "The Sun's day"],
  ["Monday", "The Moon's day"],
  ["Tuesday", "Mars's day"],
  ["Wednesday", "Mercury's day"],
  ["Thursday", "Jupiter's day"],
  ["Friday", "Venus's day"],
  ["Saturday", "Saturn's day"],
];

/**
 * The days of the week, numbered from Sunday, the API's numbering.
 */
export const WEEKDAY_LABELS: readonly string[] = WEEKDAYS.map(
  ([label]) => label,
);

/**
 * The id prefix of a filter rule mirroring a Group level's tags.
 */
export const GROUP_RULE_PREFIX = "group:";

/**
 * The operators a Group-owned rule may carry.
 */
export const OWNED_OPERATORS: ReadonlySet<string> = new Set([
  DISCRETE_OPERATORS.isAnyOf,
]);

/**
 * The API's operator for each operator name.
 */
export const FILTER_OPERATORS: Readonly<Record<string, FilterOperator>> = {
  [DISCRETE_OPERATORS.isAnyOf]: "IS_ANY_OF",
  [DISCRETE_OPERATORS.isNoneOf]: "IS_NONE_OF",
  [NUMBER_OPERATORS.between]: "BETWEEN",
  [NUMBER_OPERATORS.eq]: "EQ",
  [NUMBER_OPERATORS.gt]: "GT",
  [NUMBER_OPERATORS.gte]: "GTE",
  [NUMBER_OPERATORS.lt]: "LT",
  [NUMBER_OPERATORS.lte]: "LTE",
  [NUMBER_OPERATORS.neq]: "NEQ",
  [NUMBER_OPERATORS.notBetween]: "NOT_BETWEEN",
  [TEXT_OPERATORS.contains]: "CONTAINS",
  [TEXT_OPERATORS.notContains]: "NOT_CONTAINS",
};

/**
 * Range operators; a rule holding fewer ends is unfinished.
 */
export const RANGE_OPERATORS: ReadonlySet<string> = new Set([
  NUMBER_OPERATORS.between,
  NUMBER_OPERATORS.notBetween,
]);

/**
 * The tree the builder starts from when the link holds no filter.
 */
export const EMPTY_EVENT_FILTER: EventFilterQuery = {
  combinator: "and",
  id: "filter",
  rules: [],
  type: "group",
};
