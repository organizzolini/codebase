import { registerEnumType } from "@nestjs/graphql";

// 🧬 Entities

// The names are those of the ReUI filters vendored in @codebase/presentation,
// the ones Caelundas's fields offer. The API cannot import that React package,
// so the web's events-api.utilities.unit.test.ts asserts each one is a
// name the vendored catalog has.

/** Operators over a set of attributes or keys: any of, or none of. */
export const DISCRETE_OPERATORS = {
  IS_ANY_OF: "is_any_of",
  IS_NONE_OF: "is_none_of",
} as const;

/** Operators that compare a number: equality, order and ranges. */
export const NUMBER_OPERATORS = {
  BETWEEN: "between",
  EQ: "eq",
  GT: "gt",
  GTE: "gte",
  LT: "lt",
  LTE: "lte",
  NEQ: "neq",
  NOT_BETWEEN: "not_between",
} as const;

/** Operators that match part of a text. */
export const TEXT_OPERATORS = {
  CONTAINS: "contains",
  NOT_CONTAINS: "not_contains",
} as const;

/** The operators a filter rule compares with. */
export const FilterOperator = {
  ...DISCRETE_OPERATORS,
  ...NUMBER_OPERATORS,
  ...TEXT_OPERATORS,
} as const;

/** One operator of {@link FilterOperator}. */
export type FilterOperator =
  (typeof FilterOperator)[keyof typeof FilterOperator];

registerEnumType(FilterOperator, {
  description: "The operator a filter rule compares with.",
  name: "FilterOperator",
});
