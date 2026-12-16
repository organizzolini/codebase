import { Field, ID, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * How many events of a group fall on one local day.
 */
@ObjectType("EventGroupDayCount")
export class EventGroupDayCountEntity {
  @Field(() => Int, {
    description: "How many of the group's events fall on the day.",
  })
  count!: number;

  @Field(() => String, {
    description: "The day, as YYYY-MM-DD in the events' own zone.",
  })
  day!: string;
}

/**
 * What a group of the tree a grouping makes says of itself, which a group of a page extends.
 */
@ObjectType({ isAbstract: true })
export class EventGroupNodeEntity {
  @Field(() => [Int], {
    description:
      "How many distinct values the group shows in each column the query named, in that order; absent when none were named.",
    nullable: true,
  })
  columnCounts?: null | number[];

  @Field(() => Int, {
    description: "How many distinct events the group holds.",
  })
  count!: number;

  @Field(() => [EventGroupDayCountEntity], {
    description:
      "How many of the group's events fall on each local day, days ascending; absent unless the query asked for days.",
    nullable: true,
  })
  dayCounts?: EventGroupDayCountEntity[] | null;

  @Field(() => Boolean, {
    description:
      "Whether the group has children, even where its child page is left out.",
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
