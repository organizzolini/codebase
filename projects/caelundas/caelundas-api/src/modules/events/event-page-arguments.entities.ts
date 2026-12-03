import { ArgsType as ArgumentsType, Field } from "@nestjs/graphql";

import { EventPageInputEntity } from "../paging/event-page-input.entities";

import { EventsArguments } from "./events-arguments.entities";
import { EVENT_PAGE_ARGUMENT_DESCRIPTION } from "./events.constants";

// 📥 Arguments

/**
 * What the eventPage query reads: the events arguments, then the page.
 */
@ArgumentsType()
export class EventPageArguments extends EventsArguments {
  @Field(() => EventPageInputEntity, {
    description: EVENT_PAGE_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  page?: EventPageInputEntity | null;
}
