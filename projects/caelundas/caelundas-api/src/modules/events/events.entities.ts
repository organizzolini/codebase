import { Field, ID, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * An attribute an event carries: a value of one field.
 */
@ObjectType("CalendarEventAttribute")
export class CalendarEventAttributeEntity {
  @Field(() => Int, {
    description: "1 for a value, 0 for a field.",
  })
  depth!: number;

  @Field(() => ID)
  id!: string;

  @Field(() => String, { description: "The attribute's own label." })
  name!: string;

  @Field(() => [String], {
    description: "The field's name, then the value's, for display.",
  })
  names!: string[];

  @Field(() => String, {
    description: "The field's slug, then the value's, joined by `_`.",
  })
  path!: string;

  @Field(() => String, {
    description: "The attribute's name as a slug, unique among its siblings.",
  })
  slug!: string;
}

/**
 * One astronomical event as the calendar shows it. `start` and `end` are
 * equal for an instant.
 */
@ObjectType("CalendarEvent")
export class CalendarEventEntity {
  @Field(() => [CalendarEventAttributeEntity], {
    description:
      "The attributes the event was given, in path order, those the selection keeps.",
  })
  attributes!: CalendarEventAttributeEntity[];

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

  @Field(() => String, {
    description: "The observer's IANA time zone.",
  })
  timezone!: string;
}
