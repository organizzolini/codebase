import {
  Field,
  InputType,
  ObjectType,
  registerEnumType,
} from "@nestjs/graphql";

// 🧬 Entities

/**
 * How a group joins the conditions in it.
 */
export const EventFilterCombinator = {
  AND: "and",
  OR: "or",
} as const;

/**
 * One of the ways a group joins its conditions.
 */
export type EventFilterCombinator =
  (typeof EventFilterCombinator)[keyof typeof EventFilterCombinator];

registerEnumType(EventFilterCombinator, {
  description: "How a filter group joins the conditions and groups in it.",
  name: "EventFilterCombinator",
});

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

/**
 * One condition of a filter as the query gives it: a field, an operator and
 * the values it compares with.
 */
@ObjectType("EventFilterRule")
export class EventFilterRuleEntity {
  @Field(() => Boolean, {
    description: "Keeps the events the condition does not hold for instead.",
    nullable: true,
  })
  negated?: boolean | null;

  @Field(() => String, {
    description:
      "The operator, such as is_any_of, has_any_of, has_all_of, is_none_of, between, not_between, contains, not_contains, eq, neq, gt, gte, lt or lte.",
  })
  operator!: string;

  @Field(() => [String], {
    description:
      "The field's id as its path: tag:<root tag id> for a tag root, or date, weekday, hour, duration, duration-minutes, temporality or text.",
  })
  path!: string[];

  @Field(() => [String], {
    description:
      "What the rule compares with: the tag ids or bucket names to pick from, the two ends of a range, or the one number or text, each written as text.",
    nullable: true,
  })
  values?: null | string[];
}

/**
 * Conditions and nested groups joined under one combinator.
 */
@ObjectType("EventFilterGroup")
export class EventFilterGroupEntity {
  @Field(() => EventFilterCombinator)
  combinator!: EventFilterCombinator;

  @Field(() => [EventFilterGroupEntity], {
    description: "The groups nested in this one.",
    nullable: true,
  })
  groups?: EventFilterGroupEntity[] | null;

  @Field(() => [EventFilterRuleEntity], {
    description: "The conditions of this group.",
    nullable: true,
  })
  rules?: EventFilterRuleEntity[] | null;
}

// 📥 Inputs

/**
 * One condition of a filter given in a query. A rule that is not finished,
 * with no known operator or no usable values, is left out of the filter rather
 * than failing it.
 */
@InputType("EventFilterRuleInput")
export class EventFilterRuleInputEntity {
  @Field(() => FilterOperator, {
    description: "The operator, one of the FilterOperator values.",
  })
  filterOperator!: FilterOperator;

  @Field(() => Boolean, {
    description: "Keeps the events the condition does not hold for instead.",
    nullable: true,
  })
  negated?: boolean | null;

  @Field(() => [String], {
    description:
      "The field's id as its path: tag:<root tag id> for a tag root, or date, weekday, hour, duration, duration-minutes, temporality or text.",
  })
  path!: string[];

  @Field(() => [String], {
    description:
      "What the rule compares with: the tag ids or bucket names to pick from, the two ends of a range, or the one number or text, each written as text.",
    nullable: true,
  })
  values?: null | string[];
}

/**
 * Conditions and nested groups joined under one combinator, as a query gives
 * them.
 */
@InputType("EventFilterGroupInput")
export class EventFilterGroupInputEntity {
  @Field(() => EventFilterCombinator)
  combinator!: EventFilterCombinator;

  @Field(() => [EventFilterGroupInputEntity], {
    description: "The groups nested in this one.",
    nullable: true,
  })
  groups?: EventFilterGroupInputEntity[] | null;

  @Field(() => [EventFilterRuleInputEntity], {
    description: "The conditions of this group.",
    nullable: true,
  })
  rules?: EventFilterRuleInputEntity[] | null;
}
