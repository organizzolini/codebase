import { Field, ID, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * One group of the tree a grouping makes, with the groups beneath it; the
 * events stay in the events query.
 */
@ObjectType("EventGroupNode")
export class EventGroupNodeEntity {
  @Field(() => [EventGroupNodeEntity], {
    description: "The groups of the next level inside this one, in order.",
  })
  children!: EventGroupNodeEntity[];

  @Field(() => Int, {
    description: "How many distinct events the group holds.",
  })
  count!: number;

  @Field(() => Boolean, {
    description:
      "Whether the group has children in the whole tree, even where the children are left out.",
  })
  hasChildren!: boolean;

  @Field(() => ID, {
    description:
      "Unique in the tree: the ids of the ancestors and the group's own key, which a client's own tree builds the same way.",
  })
  id!: string;

  @Field(() => String, {
    description:
      "The group's own key: a tag's id or a derived value; null for the events with no value at its level.",
    nullable: true,
  })
  key!: null | string;

  @Field(() => String, {
    description: "The group's name: a tag's own, the key, or No <field>.",
  })
  label!: string;

  @Field(() => Int, {
    description: "The group's depth in the tree: 0 for the top level.",
  })
  level!: number;
}
