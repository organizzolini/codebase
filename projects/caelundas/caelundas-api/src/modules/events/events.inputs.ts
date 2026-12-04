import { ArgsType as ArgumentsType, Field, InputType } from "@nestjs/graphql";

import { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import { EventGroupingEntity } from "../grouping/event-grouping.entities";
import { EventPageInputEntity } from "../paging/event-page-input.entities";
import { EventSelectionEntity } from "../selecting/event-selection.entities";
import { EventSortLevelEntity } from "../sorting/event-sort-level.entities";

import {
  EVENT_FILTER_ARGUMENT_DESCRIPTION,
  EVENT_GROUPING_ARGUMENT_DESCRIPTION,
  EVENT_PAGE_ARGUMENT_DESCRIPTION,
  EVENT_PERIOD_DEPRECATION,
  EVENT_SELECT_ARGUMENT_DESCRIPTION,
  EVENT_SORT_ARGUMENT_DESCRIPTION,
} from "./events.constants";

// 📥 Inputs

/**
 * Deprecated: a half-open span of time, the date filter's older form.
 */
@InputType("PeriodInput")
export class PeriodInput {
  @Field(() => Date, {
    description: "The moment the period stops at, which it does not include.",
  })
  end!: Date | string;

  @Field(() => Date, { description: "The first moment the period includes." })
  start!: Date | string;
}

// 📥 Arguments

/**
 * What the events and eventGroups queries read: the filter, with its date
 * facet, then the grouping, sort and selection that shape the events.
 */
@ArgumentsType()
export class EventsArguments {
  @Field(() => EventFilterGroupEntity, {
    description: EVENT_FILTER_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  filter?: EventFilterGroupEntity | null;

  @Field(() => EventGroupingEntity, {
    description: EVENT_GROUPING_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  grouping?: EventGroupingEntity | null;

  @Field(() => PeriodInput, {
    deprecationReason: EVENT_PERIOD_DEPRECATION,
    nullable: true,
  })
  period?: null | PeriodInput;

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
