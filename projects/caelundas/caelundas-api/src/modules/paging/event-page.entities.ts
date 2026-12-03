import { Field, Int, ObjectType } from "@nestjs/graphql";

import { CalendarEventEntity } from "../events/modules/calendar-event/calendar-event.entities";
import { EventGroupNodeEntity } from "../grouping/event-group-node.entities";

import { EventPageInfoEntity } from "./event-page-info.entities";

// 🧬 Entities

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
