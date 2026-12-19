import { registerEnumType } from "@nestjs/graphql";

// 🧬 Entities

// The names are those of the ReUI filters vendored in @codebase/presentation,
// the ones Caelundas's fields offer. The API cannot import that React package,
// so the web's events-api.utilities.unit.test.ts asserts each one is a
// name the vendored catalog has.

/** The operators a filter rule compares with. */
export const FilterOperator = {
  BETWEEN: "between",
  CONTAINS: "contains",
  EQ: "eq",
  GT: "gt",
  GTE: "gte",
  HAS_ALL_OF: "has_all_of",
  HAS_ANY_OF: "has_any_of",
  IS_ANY_OF: "is_any_of",
  IS_NONE_OF: "is_none_of",
  LT: "lt",
  LTE: "lte",
  NEQ: "neq",
  NOT_BETWEEN: "not_between",
  NOT_CONTAINS: "not_contains",
} as const;

/** One operator of {@link FilterOperator}. */
export type FilterOperator =
  (typeof FilterOperator)[keyof typeof FilterOperator];

registerEnumType(FilterOperator, {
  description: "The operator a filter rule compares with.",
  name: "FilterOperator",
});
