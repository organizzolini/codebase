import { Field, Int, ObjectType } from "@nestjs/graphql";

import { Numbered } from "@codebase/interface";

import { CalendarEventEntity } from "../events/events.entities";
import { EventGroupNodeEntity } from "../grouping/event-group-node.entities";

import { EventPageInfoEntity } from "./event-page-info.entities";

// 🧬 Entities

/**
 * One page of the list: its rows, with the counts of the whole.
 */
@ObjectType("EventPage", {
  description:
    "One page of the list. Its rows are groups when grouped and events otherwise, and its nodes are the events of those rows.",
})
export class EventPageEntity extends Numbered(CalendarEventEntity) {
  @Field(() => [CalendarEventEntity], {
    deprecationReason: "Read nodes.",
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
    deprecationReason: "Read pageInfo.",
    description: "Where this page sits among the pages.",
  })
  page!: EventPageInfoEntity;

  @Field(() => Int, {
    deprecationReason: "Read totalCount.",
    description:
      "How many top-level rows the whole list holds: groups when grouped, events otherwise.",
  })
  total!: number;
}
