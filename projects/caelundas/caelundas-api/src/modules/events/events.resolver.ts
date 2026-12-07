import { BadRequestException } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { EventFilterGroupInputEntity } from "../filtering/modules/rules/event-filter.entities";
import { EventGroupNodeEntity } from "../grouping/event-group-node.entities";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { EventPageEntity } from "../paging/event-page.entities";
import { PagingService } from "../paging/paging.service";
import { SelectingService } from "../selecting/selecting.service";
import { SortingService } from "../sorting/sorting.service";
import {
  EventFacetEntity,
  EventTagRootEntity,
} from "../tags/modules/facets/event-facet.entities";
import { TagsService } from "../tags/tags.service";

import {
  DERIVED_TAG_ROOTS,
  EVENT_FILTER_ARGUMENT_DESCRIPTION,
} from "./events.constants";
import { CalendarEventEntity, EventsDatasetEntity } from "./events.entities";
import { EventPageArguments, EventsArguments } from "./events.inputs";
import { EventsService } from "./events.service";

import type { EventFilterGroup } from "../filtering/filtering.types";
import type { TagIndex } from "../tags/tags.types";
import type { EventsRange } from "./events-read.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the dataset, events and facets queries over the Caelundas Postgres.
 */
@Resolver()
export class EventsResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly filterableService: FilterableService,
    private readonly filteringService: FilteringService,
    private readonly groupableService: GroupableService,
    private readonly groupingService: GroupingService,
    private readonly pagingService: PagingService,
    private readonly selectingService: SelectingService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔏 Private Methods

  /**
   * The filter cleaned of what the menus leave out, with the range its date facet names.
   */
  private readFilter(
    query: Readonly<{
      filter?: GraphQLData<EventFilterGroupInputEntity> | null | undefined;
    }>,
    index: TagIndex,
    options: Readonly<{ required: boolean }>,
  ): { filter: EventFilterGroup | null; range: EventsRange } {
    const filter = this.filteringService.parse(
      this.filterableService.sanitize(query.filter, index),
    );
    const dates = this.filteringService.readDateRange(filter);

    if (options.required && dates === null) {
      throw new BadRequestException(
        "A date filter is required: add the date rule, with the first and last day, to the filter.",
      );
    }

    return { filter, range: { dates } };
  }

  /**
   * The tag roots counted over the filter, shared by facets and tagRoots.
   */
  private async readTagRoots(
    filter: GraphQLData<EventFilterGroupInputEntity> | null | undefined,
  ): Promise<GraphQLData<EventFacetEntity>[]> {
    const index = await this.tagsService.index();
    const read = this.readFilter({ filter }, index, { required: false });

    return this.eventsService.findFacets(read.range, read.filter, index);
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
   * The groups the events fall in, in order.
   */
  @Query(() => [EventGroupNodeEntity], {
    description:
      "The tree of groups the events that meet the filter fall in, a level each, in the order the sort gives, each counting its distinct events; the events stay in the events query.",
    name: "eventGroups",
  })
  public async eventGroups(
    @Arguments({ type: () => EventsArguments })
    query: GraphQLData<EventsArguments>,
  ): Promise<GraphQLData<EventGroupNodeEntity>[]> {
    const index = await this.tagsService.index();
    const levels = this.sortingService.sanitize(query.sort, index);
    const { filter, range } = this.readFilter(query, index, {
      required: true,
    });
    const cleanGrouping = this.groupableService.sanitize(
      index,
      query.grouping?.levels,
    );

    return this.eventsService.findGroups(range, filter, {
      grouping: this.groupingService.parse({ levels: cleanGrouping.levels }),
      index,
      sort: levels,
    });
  }

  /**
   * One page of the list, counting its top-level rows.
   */
  @Query(() => EventPageEntity, {
    description:
      "One page of the events that meet the filter, after the sort and grouping: a page counts top-level rows, the groups when grouped and the events otherwise. Answers the total, the page, the page's groups with their counts, and the events in them.",
    name: "eventPage",
  })
  public async eventPage(
    @Arguments({ type: () => EventPageArguments })
    query: GraphQLData<EventPageArguments>,
  ): Promise<GraphQLData<EventPageEntity>> {
    const index = await this.tagsService.index();
    const levels = this.sortingService.sanitize(query.sort, index);
    const selection = this.selectingService.sanitize(query.select, index);
    const { filter, range } = this.readFilter(query, index, {
      required: true,
    });
    const cleanGrouping = this.groupableService.sanitize(
      index,
      query.grouping?.levels,
      query.grouping?.colorBy,
    );
    const page = this.pagingService.sanitize(query.page);
    const grouping = this.groupingService.parse(cleanGrouping);
    const found = await this.eventsService.findEvents(range, filter, {
      grouping,
      index,
    });
    const events =
      levels.length === 0
        ? found
        : this.eventsService.orderEvents(found, levels, index);
    // A flat page counts events, so it needs no group tree.
    const groups =
      page.flat === true
        ? []
        : this.eventsService.orderGroups(events, levels, {
            grouping: this.groupingService.parse({
              levels: cleanGrouping.levels,
            }),
            index,
          });
    const paged = this.pagingService.apply(events, groups, page);

    return {
      events: this.selectingService.apply(paged.events, selection),
      groups: paged.groups,
      page: { count: paged.count, number: paged.number, size: paged.size },
      total: paged.total,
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
    const levels = this.sortingService.sanitize(query.sort, index);
    const selection = this.selectingService.sanitize(query.select, index);
    const { filter, range } = this.readFilter(query, index, {
      required: true,
    });
    const cleanGrouping = this.groupableService.sanitize(
      index,
      query.grouping?.levels,
      query.grouping?.colorBy,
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
   * The tag facets, counted over the events that meet the filter.
   */
  @Query(() => [EventFacetEntity], {
    deprecationReason: "Use tagRoots, which names the same roots.",
    description:
      "Every tag root and the tags beneath it, each counting the events that meet the filter, or every event when none is given.",
    name: "facets",
  })
  public async facets(
    @Arguments("filter", {
      description: EVENT_FILTER_ARGUMENT_DESCRIPTION,
      nullable: true,
      type: () => EventFilterGroupInputEntity,
    })
    filter?: GraphQLData<EventFilterGroupInputEntity> | null,
  ): Promise<GraphQLData<EventFacetEntity>[]> {
    return this.readTagRoots(filter);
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
