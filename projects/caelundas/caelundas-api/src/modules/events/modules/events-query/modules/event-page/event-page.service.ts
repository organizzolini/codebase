import { Injectable } from "@nestjs/common";

import { QuerySqlPaginationService } from "@codebase/persistence";

import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventsBinder } from "../../../../../filtering/modules/events-binder/events-binder.entities";
import { NO_PLACE } from "../../../sorting/sorting.constants";
import { SortingService } from "../../../sorting/sorting.service";

import {
  EVENT_TIES,
  SORTED_COLUMNS,
  SORTED_PREFIX,
  toEventPaging,
} from "./event-page.constants";

import type { EventsQuery, EventsStatement } from "../../events-query.types";
import type { QuerySqlSorting, QuerySqlStorage } from "@codebase/persistence";

/**
 * Compiles a page of events through the shared `QuerySqlPaginationService`, over
 * the map of the calendar's fields.
 */
@Injectable()
export class EventPageService {
  // 🏗 Dependency Injection

  constructor(
    private readonly filteringService: FilteringService,
    private readonly querySqlPaginationService: QuerySqlPaginationService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * What each sort field orders by, under a name no filter reads. A field that
   * is not here orders nothing.
   */
  private sortedBy(
    { index, sort }: EventsQuery,
    binder: EventsBinder,
  ): ReadonlyMap<string, QuerySqlStorage> {
    const places = this.sortingService.placesOf(sort, index);

    return new Map<string, QuerySqlStorage>([
      ...SORTED_COLUMNS,
      ...[...places].map(([attribute, numbers]): [string, QuerySqlStorage] => [
        `${SORTED_PREFIX}${attribute}`,
        {
          absent: NO_PLACE,
          kind: "number",
          numbers,
          table: binder.links,
        },
      ]),
    ]);
  }

  // 🌎 Public Methods

  /** One statement: each path's `total`, and the `id` of each event of its page. */
  public async compile(query: EventsQuery): Promise<EventsStatement> {
    const { dates, filter, index, page, paths, sort } = query;
    const binder = new EventsBinder(dates);
    const sorted = this.sortedBy(query, binder);
    const sorting = sort.flatMap((facet): QuerySqlSorting[] => {
      const field = `${SORTED_PREFIX}${facet.kind === "attribute" ? facet.attribute : facet.kind}`;

      return sorted.has(field)
        ? [
            {
              field,
              order: facet.direction === "asc" ? "ascending" : "descending",
            },
          ]
        : [];
    });
    const offset = Math.min(
      (page.page - 1) * page.size,
      Number.MAX_SAFE_INTEGER,
    );
    const { sort: order, sql } = await this.filteringService.build(
      index,
      binder,
      async (map) =>
        this.querySqlPaginationService.compilePage(
          { filter, page: { limit: page.size, offset }, paths, sorting },
          {
            ...map,
            paging: toEventPaging,
            read: (slug) => sorted.get(slug) ?? map.read(slug),
            ties: EVENT_TIES,
          },
          binder,
        ),
    );

    return { parameters: [...binder.parameters], sort: order, sql };
  }
}
