import { ArgsType as ArgumentsType, Field } from "@nestjs/graphql";

import { EventFilterGroupInputEntity } from "../filtering/modules/rules/event-filter.entities";
import { EventGroupingEntity } from "../grouping/event-grouping.entities";

import {
  EVENT_FILTER_ARGUMENT_DESCRIPTION,
  EVENT_GROUPING_ARGUMENT_DESCRIPTION,
  EVENT_PAGE_ARGUMENT_DESCRIPTION,
  EVENT_SELECT_ARGUMENT_DESCRIPTION,
  EVENT_SORT_ARGUMENT_DESCRIPTION,
} from "./events.constants";
import { EventPageInputEntity } from "./modules/paging/event-page-input.entities";
import { EventSelectionEntity } from "./modules/selecting/event-selection.entities";
import { EventSortLevelEntity } from "./modules/sorting/event-sort-level.entities";

// 📥 Inputs

// 📥 Arguments

/**
 * What the events and eventGroups queries read: the filter, with its date
 * facet, then the grouping, sort and selection that shape the events.
 */
@ArgumentsType()
export class EventsArguments {
  @Field(() => EventFilterGroupInputEntity, {
    description: EVENT_FILTER_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  filter?: EventFilterGroupInputEntity | null;

  @Field(() => EventGroupingEntity, {
    description: EVENT_GROUPING_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  grouping?: EventGroupingEntity | null;

  @Field(() => EventSelectionEntity, {
    description: EVENT_SELECT_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  select?: EventSelectionEntity | null;

  @Field(() => [EventSortLevelEntity], {
    description: EVENT_SORT_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  sort?: EventSortLevelEntity[] | null;
}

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
