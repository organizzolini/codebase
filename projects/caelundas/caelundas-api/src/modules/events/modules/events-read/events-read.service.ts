import { Injectable } from "@nestjs/common";

import { GroupableService } from "../../../grouping/modules/groupable/groupable.service";
import { TagsService } from "../../../tags/tags.service";
import { EventsService } from "../../events.service";
import { FilteringReadService } from "../filtering-read/filtering-read.service";
import { PaginationService } from "../pagination/pagination.service";
import { SelectionService } from "../selection/selection.service";
import { SortingService } from "../sorting/sorting.service";

import type { EventPageArguments } from "../../events.entities";
import type { SanitizedRead, SanitizedReadOptions } from "../../events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the events of a paged query after cleaning its sort, selection,
 * filter, grouping and page, so every paged read cleans them alike.
 */
@Injectable()
export class EventsReadService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly filteringReadService: FilteringReadService,
    private readonly groupableService: GroupableService,
    private readonly paginationService: PaginationService,
    private readonly selectionService: SelectionService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * A paged query's cleaned pieces and its ordered events, with the group tree
   * unless the page is flat and none is required.
   */
  public async readSanitized(
    query: GraphQLData<EventPageArguments>,
    options: SanitizedReadOptions,
  ): Promise<SanitizedRead> {
    const index = await this.tagsService.index();
    const sort = this.sortingService.sanitize(query.sort, index);
    const selection = this.selectionService.sanitize(query.select, index);
    const { dates, filter } = this.filteringReadService.read(query, index, {
      required: true,
    });
    const grouping = this.groupableService.sanitize(
      index,
      query.grouping?.levels,
      query.grouping?.colorBy,
    );
    const page = this.paginationService.sanitize(query.page);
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
