import { Field, ID, Int, ObjectType } from "@nestjs/graphql";

import { EventGroupKeyEntity } from "../../../grouping/event-group-key.entities";

import { CalendarEventTagEntity } from "./calendar-event-tag.entities";

// 🧬 Entities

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
