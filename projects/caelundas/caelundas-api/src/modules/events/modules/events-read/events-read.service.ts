import { Injectable } from "@nestjs/common";

import { CalendarEventsService } from "../calendar-events/calendar-events.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { PagingService } from "../paging/paging.service";
import { SelectingService } from "../selecting/selecting.service";
import { TagsService } from "../tags/tags.service";

import { FilteringReadService } from "./modules/filtering-read/filtering-read.service";

import type { EventPageArguments } from "../../events.entities";
import type { SanitizedRead, SanitizedReadOptions } from "../../events.types";
import type { DateRange, EventFilterGroup } from "../filtering/filtering.types";
import type { EventFilterGroupInputEntity } from "../filtering/modules/filterable/event-filter.entities";
import type { TagIndex } from "../tags/tags.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the events of a paged query after cleaning its sort, selection,
 * filter, grouping and page, so every paged read cleans them alike.
 */
@Injectable()
export class EventsReadService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: CalendarEventsService,
    private readonly filteringReadService: FilteringReadService,
    private readonly groupableService: GroupableService,
    private readonly pagingService: PagingService,
    private readonly selectingService: SelectingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The cleaned filter with the days its date rule names; a missing required
   * date rule is a bad request.
   */
  public readFilter(
    query: Readonly<{
      filter?: GraphQLData<EventFilterGroupInputEntity> | null | undefined;
    }>,
    index: TagIndex,
    options: Readonly<{ required: boolean }>,
  ): { dates: DateRange | null; filter: EventFilterGroup | null } {
    return this.filteringReadService.read(query, index, options);
  }

  /**
   * A paged query's cleaned pieces and its ordered events, with the group tree
   * unless the page is flat and none is required.
   */
  public async readSanitized(
    query: GraphQLData<EventPageArguments>,
    options: SanitizedReadOptions,
  ): Promise<SanitizedRead> {
    const index = await this.tagsService.index();
    const sort = this.eventsService.sanitizeSort(query.sort, index);
    const selection = this.selectingService.sanitize(query.select, index);
    const { dates, filter } = this.filteringReadService.read(query, index, {
      required: true,
    });
    const grouping = this.groupableService.sanitize(
      index,
      query.grouping?.levels,
      query.grouping?.colorBy,
    );
    const page = this.pagingService.sanitize(query.page);
    // A flat page counts events, so it needs no group tree.
    const ordered = await this.eventsService.readOrdered({ dates }, filter, {
      grouping,
      index,
      sort,
      withGroups: options.groupsRequired || page.flat !== true,
    });

    return { index, ordered, page, selection };
  }
}
