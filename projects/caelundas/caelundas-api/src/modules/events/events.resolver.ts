import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import { EventGroupNodeEntity } from "../grouping/event-group-node.entities";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { PeriodInput } from "../layouts/modules/periods/period-input.entities";
import { EventPageEntity } from "../paging/event-page.entities";
import { PagingService } from "../paging/paging.service";
import { SelectingService } from "../selecting/selecting.service";
import { SortingService } from "../sorting/sorting.service";
import { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";

import { EventPageArguments } from "./event-page-arguments.entities";
import { EventsArguments } from "./events-arguments.entities";
import { EVENT_FILTER_ARGUMENT_DESCRIPTION } from "./events.constants";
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
    @Inject(SortingService) private readonly sortingService: SortingService,
    @Inject(SelectingService)
    private readonly selectingService: SelectingService,
    @Inject(PagingService) private readonly pagingService: PagingService,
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
   * The groups the events fall in, in order.
   */
  @Query(() => [EventGroupNodeEntity], {
    description:
      "The tree of groups the events that overlap a period and meet the filter fall in, a level each, in the order the sort gives, each counting its distinct events; the events stay in the events query.",
    name: "eventGroups",
  })
  public async eventGroups(
    @Arguments() query: EventsArguments,
  ): Promise<EventGroupNodeEntity[]> {
    const levels = await this.sortingService.sanitize(query.sort);
    const cleanFilter = await this.filterableService.sanitize(query.filter);
    const cleanGrouping = await this.groupableService.sanitize(
      query.grouping?.levels,
    );

    return this.eventsService.findGroups(
      query.period,
      this.filterService.parse(cleanFilter),
      {
        grouping: this.groupingService.parse({ levels: cleanGrouping.levels }),
        sort: levels,
      },
    );
  }

  /**
   * One page of the list, counting its top-level rows.
   */
  @Query(() => EventPageEntity, {
    description:
      "One page of the events that overlap a period and meet the filter, after the sort and grouping: a page counts top-level rows, the groups when grouped and the events otherwise. Answers the total, the page, the page's groups with their counts, and the events in them.",
    name: "eventPage",
  })
  public async eventPage(
    @Arguments() query: EventPageArguments,
  ): Promise<EventPageEntity> {
    const levels = await this.sortingService.sanitize(query.sort);
    const selection = await this.selectingService.sanitize(query.select);
    const cleanFilter = await this.filterableService.sanitize(query.filter);
    const cleanGrouping = await this.groupableService.sanitize(
      query.grouping?.levels,
      query.grouping?.colorBy,
    );
    const page = this.pagingService.sanitize(query.page);
    const grouping = this.groupingService.parse(cleanGrouping);
    const found = await this.eventsService.findEvents(
      query.period,
      this.filterService.parse(cleanFilter),
      { grouping },
    );
    const events =
      levels.length === 0
        ? found
        : await this.eventsService.orderEvents(found, levels);
    // A flat page counts events, so it needs no group tree.
    const groups =
      page.flat === true
        ? []
        : await this.eventsService.orderGroups(
            events,
            this.groupingService.parse({ levels: cleanGrouping.levels }),
            levels,
          );
    const paged = this.pagingService.apply(events, groups, page);

    return {
      events: this.selectingService.apply(paged.events, selection),
      groups: paged.groups,
      page: { count: paged.count, number: paged.number, size: paged.size },
      total: paged.total,
    };
  }

  /**
   * The events that overlap a period and meet a filter, with what is selected.
   */
  @Query(() => [CalendarEventEntity], {
    description:
      "The events that overlap a period and meet the filter, earliest first, each with its tags and the group keys it falls in at each grouping level.",
    name: "events",
  })
  public async events(
    @Arguments() query: EventsArguments,
  ): Promise<CalendarEventEntity[]> {
    const levels = await this.sortingService.sanitize(query.sort);
    const selection = await this.selectingService.sanitize(query.select);
    const cleanFilter = await this.filterableService.sanitize(query.filter);
    const cleanGrouping = await this.groupableService.sanitize(
      query.grouping?.levels,
      query.grouping?.colorBy,
    );
    const events = await this.eventsService.findEvents(
      query.period,
      this.filterService.parse(cleanFilter),
      { grouping: this.groupingService.parse(cleanGrouping) },
    );

    return this.selectingService.apply(
      levels.length === 0
        ? events
        : await this.eventsService.orderEvents(events, levels),
      selection,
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
