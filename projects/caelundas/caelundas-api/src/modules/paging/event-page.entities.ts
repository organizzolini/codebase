import { Field, ObjectType } from "@nestjs/graphql";

import { Numbered } from "@codebase/interface";

import { CalendarEventEntity } from "../events/events.entities";
import { EventGroupNodeEntity } from "../grouping/event-group-node.entities";

// 🧬 Entities

/**
 * One page of the list: its rows, with the counts of the whole.
 */
@ObjectType("EventPage", {
  description:
    "One page of the list. Its rows are groups when grouped and events otherwise, and its nodes are the events of those rows.",
})
export class EventPageEntity extends Numbered(CalendarEventEntity) {
  @Field(() => [EventGroupNodeEntity], {
    description:
      "The page's top-level groups with the groups beneath them, each counting its distinct events; none when ungrouped.",
  })
  groups!: EventGroupNodeEntity[];
}
