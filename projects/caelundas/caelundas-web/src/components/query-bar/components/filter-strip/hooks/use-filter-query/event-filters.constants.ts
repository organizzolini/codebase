import type { FilterOperator } from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "./event-filters.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Prefix of every tag field's id, naming its tag root.
 */
export const TAG_FIELD_PREFIX = "tag:";

/**
 * Tag operators; a tag also matches every node beneath it.
 */
export const TAG_OPERATORS = {
  hasAllOf: "has_all_of",
  hasAnyOf: "has_any_of",
  isAnyOf: "is_any_of",
  isNoneOf: "is_none_of",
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
 * The builder's name for the tag editor.
 */
export const TAG_OPTIONS_EDITOR = "tag-options";

/**
 * The name the date field's editor is registered under with the builder.
 */
export const DATE_RANGE_EDITOR = "date-range";

/**
 * The operators the derived fields offer, by what they do.
 */
export const DERIVED_OPERATORS = {
  between: "between",
  contains: "contains",
  isAnyOf: "is_any_of",
  isNoneOf: "is_none_of",
  notBetween: "not_between",
  notContains: "not_contains",
} as const;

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
 * Numeric field operators: equality, orderings, and a range.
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
 * The id prefix of a filter rule mirroring a Group level's tags.
 */
export const GROUP_RULE_PREFIX = "group:";

/**
 * The operators a Group-owned rule may carry, older links included.
 */
export const OWNED_OPERATORS: ReadonlySet<string> = new Set([
  TAG_OPERATORS.hasAnyOf,
  TAG_OPERATORS.isAnyOf,
]);

/**
 * The API's operator for each operator name.
 */
export const FILTER_OPERATORS: Readonly<Record<string, FilterOperator>> = {
  between: "BETWEEN",
  contains: "CONTAINS",
  eq: "EQ",
  gt: "GT",
  gte: "GTE",
  has_all_of: "HAS_ALL_OF",
  has_any_of: "HAS_ANY_OF",
  is_any_of: "IS_ANY_OF",
  is_none_of: "IS_NONE_OF",
  lt: "LT",
  lte: "LTE",
  neq: "NEQ",
  not_between: "NOT_BETWEEN",
  not_contains: "NOT_CONTAINS",
};

/**
 * Range operators; a rule holding fewer ends is unfinished.
 */
export const RANGE_OPERATORS: ReadonlySet<string> = new Set([
  DERIVED_OPERATORS.between,
  DERIVED_OPERATORS.notBetween,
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
