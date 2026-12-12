import { Field, Int, ObjectType } from "@nestjs/graphql";

import {
  CalendarEventEntity,
  EventGroupNodeEntity,
} from "../../events.entities";

// 🧬 Entities

/**
 * Where a page sits among the pages of a list.
 */
@ObjectType("EventPageInfo")
export class EventPageInfoEntity {
  @Field(() => Int, {
    description: "How many pages the whole list takes: at least one.",
  })
  count!: number;

  @Field(() => Int, {
    description: "The page's place, from 1, kept within the pages there are.",
  })
  number!: number;

  @Field(() => Int, {
    description: "How many top-level rows a page holds at most.",
  })
  size!: number;
}

/**
 * One page of the list: its rows, with the counts of the whole.
 */
@ObjectType("EventPage")
export class EventPageEntity {
  @Field(() => [CalendarEventEntity], {
    description:
      "The events of the page's rows: the page's own when ungrouped, the ones in the page's groups otherwise; each with what the select argument keeps.",
  })
  events!: CalendarEventEntity[];

  @Field(() => [EventGroupNodeEntity], {
    description:
      "The page's top-level groups with the groups beneath them, each counting its distinct events; none when ungrouped.",
  })
  groups!: EventGroupNodeEntity[];

  @Field(() => EventPageInfoEntity, {
    description: "Where this page sits among the pages.",
  })
  page!: EventPageInfoEntity;

  @Field(() => Int, {
    description:
      "How many top-level rows the whole list holds: groups when grouped, events otherwise.",
  })
  total!: number;
}
