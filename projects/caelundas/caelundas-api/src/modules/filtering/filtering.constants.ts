import { z } from "zod";

import type { EventFilterGroup, EventFilterRule } from "./filtering.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** How a filter group joins the conditions and groups in it. */
export const EVENT_FILTER_COMBINATORS = {
  AND: "and",
  OR: "or",
} as const;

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
export const FILTER_OPERATORS = {
  ...DISCRETE_OPERATORS,
  ...NUMBER_OPERATORS,
  ...TEXT_OPERATORS,
} as const;

/** Caps each node's size, so requests cannot build unbounded SQL. */
export const EVENT_FILTER_MAXIMUM_BREADTH = 256;

/** Validates one condition from GraphQL, whose optional fields may be null. */
export const eventFilterRuleSchema: z.ZodType<EventFilterRule> = z
  .object({
    filterOperator: z.string(),
    negated: z
      .boolean()
      .nullish()
      .transform((negated) => negated === true),
    path: z.array(z.string()).max(EVENT_FILTER_MAXIMUM_BREADTH),
    values: z
      .array(z.string())
      .max(EVENT_FILTER_MAXIMUM_BREADTH)
      .nullish()
      .transform((values) => values ?? []),
  })
  .transform(({ filterOperator, ...rule }) => ({
    ...rule,
    operator: filterOperator,
  }));

/** Validates a filter group and its nested groups, defaulting missing lists. */
export const eventFilterGroupSchema: z.ZodType<EventFilterGroup> = z.object({
  combinator: z.enum(["and", "or"]),
  groups: z
    .array(z.lazy(() => eventFilterGroupSchema))
    .max(EVENT_FILTER_MAXIMUM_BREADTH)
    .nullish()
    .transform((groups) => groups ?? []),
  rules: z
    .array(eventFilterRuleSchema)
    .max(EVENT_FILTER_MAXIMUM_BREADTH)
    .nullish()
    .transform((rules) => rules ?? []),
});
