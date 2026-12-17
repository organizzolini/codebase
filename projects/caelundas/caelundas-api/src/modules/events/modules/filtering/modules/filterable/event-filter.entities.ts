import { Field, InputType, ObjectType } from "@nestjs/graphql";

import { EventFilterCombinator } from "./event-filter-combinator.entities";
import {
  EventFilterRuleEntity,
  EventFilterRuleInputEntity,
} from "./event-filter-rule.entities";

// 🧬 Entities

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
