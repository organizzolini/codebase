import { ObjectType } from "@nestjs/graphql";

import { Numbered } from "@codebase/interface";

import { CalendarEventEntity } from "../../events.entities";

// 🧬 Entities

/**
 * One page of events, with the counts of the whole list.
 */
@ObjectType("EventPage", {
  description:
    "One page of events, with the total count and page metadata of the whole list.",
})
export class EventPageEntity extends Numbered(CalendarEventEntity) {}
