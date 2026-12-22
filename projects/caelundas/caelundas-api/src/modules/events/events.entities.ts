import { Field, ID, Int, ObjectType, registerEnumType } from "@nestjs/graphql";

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

/**
 * A node of the tag tree attached to an event.
 */
@ObjectType("CalendarEventTag")
export class CalendarEventTagEntity {
  @Field(() => Int, {
    description: "How many ancestors the tag has, so a root is 0.",
  })
  depth!: number;

  @Field(() => ID)
  id!: string;

  @Field(() => String, { description: "The tag's own label." })
  name!: string;

  @Field(() => [String], {
    description: "Every name from the root down to this tag, for display.",
  })
  names!: string[];

  @Field(() => String, {
    description: "Every slug from the root down to this tag, joined by `_`.",
  })
  path!: string;

  @Field(() => String, {
    description: "The tag's name as a slug, unique among its siblings.",
  })
  slug!: string;
}

/**
 * One astronomical event as the calendar shows it. `start` and `end` are
 * equal for an instant.
 */
@ObjectType("CalendarEvent")
export class CalendarEventEntity {
  @Field(() => Int, {
    description:
      "Whole minutes from start to end, 0 for an instant; null with an open edge, or when the selection leaves out the duration column.",
    nullable: true,
  })
  durationMinutes!: null | number;

  @Field(() => Date, {
    description:
      "When the event ends, as an instant; null when the span runs past the ephemeris data, so it is open at the end.",
    nullable: true,
  })
  end!: Date | null | string;

  @Field(() => ID)
  id!: string;

  @Field(() => String, {
    description:
      "What the event is, such as Mars Retrograde; null when the selection leaves out the name column.",
    nullable: true,
  })
  name!: null | string;

  @Field(() => String, { description: "A sentence or so of detail about it." })
  note!: string;

  @Field(() => Date, {
    description:
      "When the event starts, as an instant; null when the span begins before the ephemeris data, so it is open at the start.",
    nullable: true,
  })
  start!: Date | null | string;

  @Field(() => String, {
    description:
      "The calendar day the event starts on in its own zone, as YYYY-MM-DD; null when the start is open.",
    nullable: true,
  })
  startLocalDay!: null | string;

  @Field(() => Int, {
    description:
      "The hour from 0 to 23 the event starts in in its own zone; null when the start is open.",
    nullable: true,
  })
  startLocalHour!: null | number;

  @Field(() => [CalendarEventTagEntity], {
    description:
      "The tags the event was given, in path order, those the selection keeps.",
  })
  tags!: CalendarEventTagEntity[];

  @Field(() => String, {
    description: "The observer's IANA time zone.",
  })
  timezone!: string;
}
