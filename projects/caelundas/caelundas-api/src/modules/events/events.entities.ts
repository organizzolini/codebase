import { Field, ID, Int, ObjectType } from "@nestjs/graphql";

import { EventGroupKeyEntity } from "../grouping/event-group-key.entities";

// 🧬 Entities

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

  @Field(() => String, {
    description: "Every name from the root down to this tag, joined by ' / '.",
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
      "Whole minutes from start to end, 0 for an instant; null when the selection leaves out the duration column.",
    nullable: true,
  })
  durationMinutes!: null | number;

  @Field(() => Date, { description: "When the event ends, as an instant." })
  end!: Date | string;

  @Field(() => [[EventGroupKeyEntity]], {
    description:
      "The groups the event falls in, one list per level of the query's grouping, then one for its color level when it has one: several for an event with several tags in a dimension, none for one with no key there. Empty when the query asked for neither.",
  })
  groups!: EventGroupKeyEntity[][];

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

  @Field(() => Date, { description: "When the event starts, as an instant." })
  start!: Date | string;

  @Field(() => String, {
    description:
      "The calendar day the event starts on in its own zone, as YYYY-MM-DD.",
  })
  startLocalDay!: string;

  @Field(() => Int, {
    description: "The hour from 0 to 23 the event starts in in its own zone.",
  })
  startLocalHour!: number;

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

/**
 * The span the whole dataset covers and the zone its events were computed
 * in.
 */
@ObjectType("EventsDataset")
export class EventsDatasetEntity {
  @Field(() => Int, { description: "How many events the dataset holds." })
  count!: number;

  @Field(() => Date, {
    description: "The end of the latest event, as an instant.",
  })
  end!: Date | string;

  @Field(() => Date, {
    description: "The start of the earliest event, as an instant.",
  })
  start!: Date | string;

  @Field(() => String, {
    description:
      "The IANA zone most events were computed in, for rendering local time.",
  })
  timezone!: string;
}
