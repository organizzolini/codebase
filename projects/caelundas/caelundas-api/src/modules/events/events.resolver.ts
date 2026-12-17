import { Args as Arguments, ID, Query, Resolver } from "@nestjs/graphql";

import {
  DERIVED_TAG_ROOTS,
  EVENT_FILTER_ARGUMENT_DESCRIPTION,
  EVENT_PAGE_PARENT_ARGUMENT_DESCRIPTION,
} from "./events.constants";
import {
  CalendarEventEntity,
  EventPageArguments,
  EventsArguments,
  EventsDatasetEntity,
} from "./events.entities";
import { CalendarEventsService } from "./modules/calendar-events/calendar-events.service";
import { EventsReadService } from "./modules/events-read/events-read.service";
import { EventFilterGroupInputEntity } from "./modules/filtering/modules/filterable/event-filter.entities";
import { FilteringReadService } from "./modules/filtering/modules/filtering-read/filtering-read.service";
import { GroupingService } from "./modules/grouping/grouping.service";
import { GroupableService } from "./modules/grouping/modules/groupable/groupable.service";
import { EventPageEntity } from "./modules/paging/event-page.entities";
import { PagingService } from "./modules/paging/paging.service";
import { SelectingService } from "./modules/selecting/selecting.service";
import { SortingService } from "./modules/sorting/sorting.service";
import {
  EventFacetEntity,
  EventTagRootEntity,
} from "./modules/tags/modules/facets/event-facet.entities";
import { TagsService } from "./modules/tags/tags.service";

import type { ReadQuery } from "./modules/calendar-events/calendar-events.types";
import type { TagIndex } from "./modules/tags/tags.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the dataset, events and tagRoots queries over the Caelundas Postgres.
 */
@Resolver()
export class EventsResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsReadService: EventsReadService,
    private readonly eventsService: CalendarEventsService,
    private readonly filteringReadService: FilteringReadService,
    private readonly groupableService: GroupableService,
    private readonly groupingService: GroupingService,
    private readonly pagingService: PagingService,
    private readonly selectingService: SelectingService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔏 Private Methods

  /**
   * The sort, selection, filter with its range, and grouping a list query asks for, each cleaned of what the menus leave out.
   */
  private readQuery(
    query: GraphQLData<EventsArguments>,
    index: TagIndex,
  ): ReadQuery {
    const levels = this.sortingService.sanitize(query.sort, index);
    const selection = this.selectingService.sanitize(query.select, index);
    const { dates, filter } = this.filteringReadService.read(query, index, {
      required: true,
    });
    const cleanGrouping = this.groupableService.sanitize(
      index,
      query.grouping?.levels,
      query.grouping?.colorBy,
    );

    return { cleanGrouping, filter, levels, range: { dates }, selection };
  }

  /**
   * The tag roots counted over the filter, read by tagRoots.
   */
  private async readTagRoots(
    filter: GraphQLData<EventFilterGroupInputEntity> | null | undefined,
  ): Promise<GraphQLData<EventFacetEntity>[]> {
    const index = await this.tagsService.index();
    const read = this.filteringReadService.read({ filter }, index, {
      required: false,
    });

    return this.eventsService.findFacets(
      { dates: read.dates },
      read.filter,
      index,
    );
  }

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
  public async dataset(): Promise<GraphQLData<EventsDatasetEntity> | null> {
    return this.eventsService.describeDataset();
  }

  /**
   * One page of the list, counting its top-level rows.
   */
  @Query(() => EventPageEntity, {
    description:
      "One page of the events that meet the filter, after the sort and grouping: a page counts top-level rows, the groups when grouped and the events otherwise. Answers the total, the page, and the events in its rows.",
    name: "eventPage",
  })
  public async eventPage(
    @Arguments({ type: () => EventPageArguments })
    query: GraphQLData<EventPageArguments>,
    @Arguments("parent", {
      description: EVENT_PAGE_PARENT_ARGUMENT_DESCRIPTION,
      nullable: true,
      type: () => ID,
    })
    parent: null | string = null,
  ): Promise<GraphQLData<EventPageEntity>> {
    // A parent needs the group tree even when the page is flat.
    const { ordered, page, selection } =
      await this.eventsReadService.readSanitized(query, {
        groupsRequired: parent !== null,
      });
    const scope =
      parent === null
        ? ordered
        : {
            events:
              this.groupingService.locate(ordered.groups, parent)?.events ?? [],
            groups: [],
          };
    const paged = this.pagingService.apply(scope.events, scope.groups, page);

    return {
      nodes: this.selectingService.apply(paged.events, selection),
      pageInfo: { count: paged.count, limit: paged.limit, page: paged.page },
      totalCount: paged.total,
    };
  }

  /**
   * The events that meet a filter, with what is selected.
   */
  @Query(() => [CalendarEventEntity], {
    description:
      "The events that meet the filter, earliest first, each with its tags and the group keys it falls in at each grouping level.",
    name: "events",
  })
  public async events(
    @Arguments({ type: () => EventsArguments })
    query: GraphQLData<EventsArguments>,
  ): Promise<GraphQLData<CalendarEventEntity>[]> {
    const index = await this.tagsService.index();
    const { cleanGrouping, filter, levels, range, selection } = this.readQuery(
      query,
      index,
    );
    const events = await this.eventsService.findEvents(range, filter, {
      grouping: this.groupingService.parse(cleanGrouping),
      index,
    });

    return this.selectingService.apply(
      levels.length === 0
        ? events
        : this.eventsService.orderEvents(events, levels, index),
      selection,
    );
  }

  /**
   * The tag roots, counted over the events that meet the filter.
   */
  @Query(() => [EventTagRootEntity], {
    description:
      "Every tag root and the tags beneath it, each counting the events that meet the filter, or every event when none is given, then the fields derived from each event's times.",
    name: "tagRoots",
  })
  public async tagRoots(
    @Arguments("filter", {
      description: EVENT_FILTER_ARGUMENT_DESCRIPTION,
      nullable: true,
      type: () => EventFilterGroupInputEntity,
    })
    filter?: GraphQLData<EventFilterGroupInputEntity> | null,
  ): Promise<GraphQLData<EventTagRootEntity>[]> {
    const roots = await this.readTagRoots(filter);

    return [
      ...roots.map((root) =>
        Object.assign(new EventTagRootEntity(), root, { isDerived: false }),
      ),
      ...DERIVED_TAG_ROOTS,
    ];
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
