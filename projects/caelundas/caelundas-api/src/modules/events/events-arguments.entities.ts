import { ArgsType as ArgumentsType, Field } from "@nestjs/graphql";

import { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import { EventGroupingEntity } from "../grouping/event-grouping.entities";
import { PeriodInput } from "../layouts/modules/periods/period-input.entities";
import { EventSelectionEntity } from "../selecting/event-selection.entities";
import { EventSortLevelEntity } from "../sorting/event-sort-level.entities";

import {
  EVENT_FILTER_ARGUMENT_DESCRIPTION,
  EVENT_GROUPING_ARGUMENT_DESCRIPTION,
  EVENT_SELECT_ARGUMENT_DESCRIPTION,
  EVENT_SORT_ARGUMENT_DESCRIPTION,
} from "./events.constants";

// 📥 Arguments

/**
 * What the events and eventGroups queries read: a period, then the filter,
 * grouping and sort that shape it.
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

  @Field(() => PeriodInput)
  period!: PeriodInput;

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
