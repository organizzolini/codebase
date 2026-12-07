import { Field, InputType, registerEnumType } from "@nestjs/graphql";

// 🧬 Entities

/** Which way a sort level orders. */
export const SortDirection = {
  ASC: "asc",
  DESC: "desc",
} as const;

/** One direction of {@link SortDirection}. */
export type SortDirection = (typeof SortDirection)[keyof typeof SortDirection];

registerEnumType(SortDirection, {
  description: "Which way a sort level orders.",
  name: "SortDirection",
});

/** What a sort level orders by; first is read as start, so it is not offered. */
export const SortKey = {
  COUNT: "count",
  DURATION: "duration",
  END: "end",
  METRIC: "metric",
  NAME: "name",
  ORDER: "order",
  START: "start",
  TAG: "tag",
} as const;

/** One key of {@link SortKey}. */
export type SortKey = (typeof SortKey)[keyof typeof SortKey];

registerEnumType(SortKey, {
  description: "What a sort level orders by.",
  name: "SortKey",
});

// 📥 Inputs

/**
 * One level of a sort: what to order by and which way.
 */
@InputType("EventSortLevelInput")
export class EventSortLevelEntity {
  @Field(() => String, {
    deprecationReason: "Use sortDirection, which is typed.",
    description: "asc or desc; defaults to asc.",
    nullable: true,
  })
  direction?: null | string;

  @Field(() => String, {
    deprecationReason: "Use sortKey, which is typed.",
    description:
      "What to order by: order (tag order), name, count, first, start, end, duration, tag or metric. Events are ordered by name, start, end, duration and tag; groups by every key but metric, which is rejected for now. Group names are the headings the web shows.",
    nullable: true,
  })
  key?: null | string;

  @Field(() => String, {
    description: "For the metric key, the slug of the metric.",
    nullable: true,
  })
  metric?: null | string;

  @Field(() => SortDirection, {
    description:
      "Which way to order, asc or desc. Use this or direction; this wins when both are sent.",
    nullable: true,
  })
  sortDirection?: null | SortDirection;

  @Field(() => SortKey, {
    description:
      "What to order by, as the key field does, but without first. Use this or key; this wins when both are sent.",
    nullable: true,
  })
  sortKey?: null | SortKey;

  @Field(() => String, {
    description:
      "For the tag key, tag:<root tag id> or the id of the tag whose children's order ranks the events; it must be sortable.",
    nullable: true,
  })
  tag?: null | string;
}
