import { Field, InputType } from "@nestjs/graphql";

// 📥 Inputs

/**
 * One level of a sort: what to order by and which way.
 */
@InputType("EventSortLevelInput")
export class EventSortLevelEntity {
  @Field(() => String, {
    description: "asc or desc; defaults to asc.",
    nullable: true,
  })
  direction?: null | string;

  @Field(() => String, {
    description:
      "What to order by: order (tag order), name, count, first, start, end, duration, tag or metric. Events are ordered by name, start, end, duration and tag; groups by every key but metric, which is rejected for now. Group names are the headings the web shows.",
  })
  key!: string;

  @Field(() => String, {
    description: "For the metric key, the slug of the metric.",
    nullable: true,
  })
  metric?: null | string;

  @Field(() => String, {
    description:
      "For the tag key, tag:<root tag id> or the id of the tag whose children's order ranks the events; it must be sortable.",
    nullable: true,
  })
  tag?: null | string;
}
