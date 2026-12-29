import { Injectable } from "@nestjs/common";

import { QuerySqlPageService } from "@codebase/persistence";

import {
  toDurationSql,
  toLinkWindowSql,
  toOverlapSql,
} from "../../../../../filtering/filtering.constants";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { NO_PLACE } from "../../../sorting/sorting.constants";
import { SortingService } from "../../../sorting/sorting.service";

import { EVENT_TIES, toEventPaging } from "./event-page.constants";

import type { EventsQuery, EventsStatement } from "../../events-query.types";
import type { EventPageSource } from "./event-page.types";
import type { QuerySqlMap, QuerySqlSorting } from "@codebase/persistence";

/**
 * Compiles a page of events through the shared `QuerySqlPageService`, over
 * the map of the calendar's fields.
 */
@Injectable()
export class EventPageService {
  // 🏗 Dependency Injection

  constructor(
    private readonly filteringService: FilteringService,
    private readonly querySqlPageService: QuerySqlPageService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The filter's map, over the source and sorting by its terms. */
  private toMap(
    map: QuerySqlMap,
    { from, terms }: EventPageSource,
  ): QuerySqlMap {
    return {
      items: { from, id: "e.id" },
      paging: toEventPaging,
      read: (slug) => {
        const storage = map.read(slug);
        const term = terms.get(slug);

        return storage?.kind === "custom" && term !== undefined
          ? { ...storage, sortKey: () => term }
          : storage;
      },
      ties: EVENT_TIES,
    };
  }

  /**
   * The events the days touch, beside each sort attribute's place, and the
   * term each sort field orders by. A field with no term orders nothing.
   */
  private toSource({ dates, index, sort }: EventsQuery): EventPageSource {
    const { places, selected } = this.sortingService.compilePlaces(sort, index);
    const terms = new Map([
      ["duration", toDurationSql("e")],
      ["end", `e."end"`],
      ["name", `e.name collate "C"`],
      ["start", "e.start"],
      ...[...places].map(
        ([attribute, column]) =>
          [attribute, `coalesce(p.${column}, ${String(NO_PLACE)})`] as const,
      ),
    ]);
    // Plain, ahead of the filter, so DuckLake skips the files outside the days.
    const events =
      dates === null
        ? "calendar_events e"
        : `(select * from calendar_events e where ${toOverlapSql("e", dates)}) as e`;

    if (selected.length === 0) return { from: events, terms };

    const bounds = toLinkWindowSql(
      dates === null ? undefined : toOverlapSql("b", dates),
    );

    return {
      from: `${events} left join (select l.calendar_event_id as id, ${selected.join(", ")} from calendar_event_attributes l${bounds} group by 1) as p on p.id = e.id`,
      terms,
    };
  }

  // 🌎 Public Methods

  /** One statement: `total`, and the `id` of each event of the page. */
  public async compile(query: EventsQuery): Promise<EventsStatement> {
    const { dates, filter, index, page, sort } = query;
    const source = this.toSource(query);
    const sorting = sort.flatMap((level): QuerySqlSorting[] => {
      const field = level.kind === "attribute" ? level.attribute : level.kind;

      return source.terms.has(field)
        ? [
            {
              field,
              order: level.direction === "asc" ? "ascending" : "descending",
            },
          ]
        : [];
    });
    const offset = Math.min(
      (page.page - 1) * page.size,
      Number.MAX_SAFE_INTEGER,
    );
    const { binder, built } = await this.filteringService.build(
      { dates, index },
      async (map, binding) =>
        this.querySqlPageService.compilePage(
          { filter, page: { limit: page.size, offset }, sorting },
          this.toMap(map, source),
          binding,
        ),
    );

    return {
      parameters: [...binder.parameters],
      sort: built.sort,
      sql: built.sql,
    };
  }
}
