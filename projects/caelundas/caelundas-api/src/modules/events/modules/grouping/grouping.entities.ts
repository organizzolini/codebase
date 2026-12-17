import { Field, InputType, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * One group an event falls in at one level of a grouping: a tag, with its
 * name and full path, or a value derived from the event's start or end.
 */
@ObjectType("EventGroupKey")
export class EventGroupKeyEntity {
  @Field(() => String, {
    description:
      "Identifies the group within its level: a tag's id, or the derived value as text, such as 2026, 2026-Q1, 2026-03, the Sunday a week starts on as YYYY-MM-DD, a day as YYYY-MM-DD, a weekday number from Sunday as 0, an hour as 00 to 23, or a duration bucket name.",
  })
  key!: string;

  @Field(() => String, {
    description: "A tag's own name; null for a derived value.",
    nullable: true,
  })
  label!: null | string;

  @Field(() => String, {
    description:
      "A tag's names from its root down, joined by ' / '; null for a derived value.",
    nullable: true,
  })
  path!: null | string;

  @Field(() => String, {
    description:
      "What sorts the group among its siblings as its tag is meant to read: each ancestor tag's rank, zero-padded, then its name, from the root down, joined by ' / '; null for a derived value.",
    nullable: true,
  })
  rank!: null | string;
}

// 📥 Inputs

/**
 * One level of a grouping: the field it groups by and, for a tag root, the
 * tags it makes a group of, each holding the events under it.
 */
@InputType("EventGroupLevelInput")
export class EventGroupLevelEntity {
  @Field(() => Int, {
    description:
      "For a tag root with no tags picked, how many levels beneath the root to group by: 1 for the root's children. A tag that ends above the depth stands for itself. Defaults to 1.",
    nullable: true,
  })
  depth?: null | number;

  @Field(() => String, {
    description:
      "What to group by: tag:<root tag id> for a tag root, or year, month, week, day, weekday or hour from each event's start, the same with an end- prefix (end-month) from its end, during-year, during-month, during-week or during-day for each period of that kind the event covers, or duration, in the zone it was observed in.",
  })
  field!: string;

  @Field(() => String, {
    description:
      "For a tag root, the id of the tag whose children to make a group of each, the root's own when absent. A tag beneath no event is no group, and an event with none of the children is in no group.",
    nullable: true,
  })
  parent?: null | string;

  @Field(() => [String], {
    description:
      "For a tag root, the ids of the tags to make a group of each, in place of the root's children or a depth.",
    nullable: true,
  })
  tags?: null | string[];
}
