import { Field, ID, ObjectType } from "@nestjs/graphql";

import { EventFilterGroupEntity } from "../filtering/modules/filterable/event-filter.entities";

// 🧬 Entities

/**
 * A saved named query the calendar applies in one step, resolved against the
 * tags the data has.
 */
@ObjectType("View")
export class ViewEntity {
  @Field(() => String, { description: "What the view keeps." })
  description!: string;

  @Field(() => EventFilterGroupEntity, {
    description:
      "The view's conditions by the ids of the tags the data has, ready to be sent back as the filter of an events or tagRoots query, each rule's operator as its filterOperator.",
  })
  filter!: EventFilterGroupEntity;

  @Field(() => ID)
  id!: string;

  @Field(() => String, { description: "The view's label." })
  name!: string;
}
