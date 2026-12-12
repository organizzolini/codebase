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

/** What a sort level orders by: a tag, or a metric by its slug. */
export const SortKey = {
  METRIC: "metric",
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
    description:
      "For the metric key, the slug of what to order by: name, count, duration, start or end. Other metrics are rejected on events and groups for now.",
    nullable: true,
  })
  metric?: null | string;

  @Field(() => SortDirection, {
    description: "Which way to order, asc or desc; defaults to asc.",
    nullable: true,
  })
  sortDirection?: null | SortDirection;

  @Field(() => SortKey, {
    description:
      "What to order by: tag or metric. A tag sort with no tag orders groups by their own tag order. Events are ordered by name, start, end, duration and tag; groups by every one of those and count too. Group names are the headings the web shows.",
  })
  sortKey!: SortKey;

  @Field(() => String, {
    description:
      "For the tag key, tag:<root tag id> or the id of the tag whose children's order ranks the events; it must be sortable. Left out, groups are ordered by their own tag order.",
    nullable: true,
  })
  tag?: null | string;
}
