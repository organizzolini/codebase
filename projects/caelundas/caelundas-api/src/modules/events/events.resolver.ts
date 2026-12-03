import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import { EventGroupingEntity } from "../grouping/event-grouping.entities";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { PeriodInput } from "../layouts/modules/periods/period-input.entities";
import { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";

import {
  EVENT_FILTER_ARGUMENT_DESCRIPTION,
  EVENT_GROUPING_ARGUMENT_DESCRIPTION,
} from "./events.constants";
import { EventsDatasetEntity } from "./events.entities";
import { EventsService } from "./events.service";
import { CalendarEventEntity } from "./modules/calendar-event/calendar-event.entities";

/**
 * Serves the dataset, events and facets queries over the Caelundas Postgres.
 */
@Resolver()
export class EventsResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(FilteringService)
    private readonly filterService: FilteringService,
    @Inject(GroupingService)
    private readonly groupingService: GroupingService,
    @Inject(EventsService) private readonly eventsService: EventsService,
    @Inject(FilterableService)
    private readonly filterableService: FilterableService,
    @Inject(GroupableService)
    private readonly groupableService: GroupableService,
  ) {}
  // 🔎 Queries

  /**
   * The span and zone of the whole dataset.
   */
  @Query(() => EventsDatasetEntity, {
    description:
      "The span the whole dataset covers and the zone its events were computed in, or null when it is empty.",
    name: "dataset",
    nullable: true,
  })
  public async dataset(): Promise<EventsDatasetEntity | null> {
    return this.eventsService.describeDataset();
  }

  /**
   * The events that overlap a period and meet a filter.
   */
  @Query(() => [CalendarEventEntity], {
    description:
      "The events that overlap a period and meet the filter, earliest first, each with its tags and the group keys it falls in at each grouping level.",
    name: "events",
  })
  public async events(
    @Arguments("period", { type: () => PeriodInput })
    period: PeriodInput,
    @Arguments("filter", {
      description: EVENT_FILTER_ARGUMENT_DESCRIPTION,
      nullable: true,
      type: () => EventFilterGroupEntity,
    })
    filter?: EventFilterGroupEntity | null,
    @Arguments("grouping", {
      description: EVENT_GROUPING_ARGUMENT_DESCRIPTION,
      nullable: true,
      type: () => EventGroupingEntity,
    })
    grouping?: EventGroupingEntity | null,
  ): Promise<CalendarEventEntity[]> {
    const cleanFilter = await this.filterableService.sanitize(filter);
    const cleanGrouping = await this.groupableService.sanitize(
      grouping?.levels,
      grouping?.colorBy,
    );

    return this.eventsService.findEvents(
      period,
      this.filterService.parse(cleanFilter),
      { grouping: this.groupingService.parse(cleanGrouping) },
    );
  }

  /**
   * The tag facets, counted over a period.
   */
  @Query(() => [EventFacetEntity], {
    description:
      "Every tag root and the tags beneath it, each counting the events that overlap the period and meet the filter, or every event when none is given.",
    name: "facets",
  })
  public async facets(
    @Arguments("period", { nullable: true, type: () => PeriodInput })
    period?: PeriodInput,
    @Arguments("filter", {
      description: EVENT_FILTER_ARGUMENT_DESCRIPTION,
      nullable: true,
      type: () => EventFilterGroupEntity,
    })
    filter?: EventFilterGroupEntity | null,
  ): Promise<EventFacetEntity[]> {
    const clean = await this.filterableService.sanitize(filter);

    return this.eventsService.findFacets(
      period,
      this.filterService.parse(clean),
    );
  }

  // 🖋️ Mutations
  // 🔗 Relations
}
