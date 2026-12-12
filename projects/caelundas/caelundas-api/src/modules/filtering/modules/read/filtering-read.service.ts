import { BadRequestException, Injectable } from "@nestjs/common";

import { FilteringService } from "../../filtering.service";
import { FilterableService } from "../filterable/filterable.service";

import type { TagIndex } from "../../../tags/tags.types";
import type { DateRange, EventFilterGroup } from "../../filtering.types";
import type { EventFilterGroupInputEntity } from "../rules/event-filter.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the filter a query was given: cleaned of what the menus leave out,
 * compiled, and with the days its date rule names.
 */
@Injectable()
export class FilteringReadService {
  // 🏗 Dependency Injection

  constructor(
    private readonly filterableService: FilterableService,
    private readonly filteringService: FilteringService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The filter cleaned of what the menus leave out, with the days its date
   * rule names; a missing date rule is a bad request when one is required.
   */
  public read(
    query: Readonly<{
      filter?: GraphQLData<EventFilterGroupInputEntity> | null | undefined;
    }>,
    index: TagIndex,
    options: Readonly<{ required: boolean }>,
  ): { dates: DateRange | null; filter: EventFilterGroup | null } {
    const filter = this.filteringService.parse(
      this.filterableService.sanitize(query.filter, index),
    );
    const dates = this.filteringService.readDateRange(filter);

    if (options.required && dates === null) {
      throw new BadRequestException(
        "A date filter is required: add the date rule, with the first and last day, to the filter.",
      );
    }

    return { dates, filter };
  }
}
