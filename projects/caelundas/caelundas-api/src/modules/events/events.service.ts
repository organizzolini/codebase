import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";
import { queryAnalytical } from "@codebase/persistence";

import { EventFilterSqlService } from "../filtering/modules/event-filter-sql/event-filter-sql.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { MILLISECONDS_PER_MINUTE } from "./events.constants";
import { SortingService } from "./modules/sorting/sorting.service";

import type { DateRange, EventFilterGroup } from "../filtering/filtering.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../tags/tags.types";
import type { CalendarEventEntity } from "./events.entities";
import type { MatchedDescription, MatchedEvents } from "./events.types";
import type { SortLevel } from "./modules/sorting/sorting.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the calendar's events, tag facets and dataset zone: filtered, ordered
 * and counted in SQL over the analytical tables, records from the repositories.
 */
@Injectable()
export class EventsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(CalendarEvent)
    private readonly calendarEventRepository: Repository<CalendarEvent>,
    @InjectRepository(CalendarEventTag)
    private readonly calendarEventTagRepository: Repository<CalendarEventTag>,
    private readonly eventFilterSqlService: EventFilterSqlService,
    private readonly naturalOrderService: NaturalOrderService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Groups event-tag link rows by event id in linear time.
   */
  private groupTagLinks(
    links: readonly CalendarEventTag[],
  ): Map<string, string[]> {
    const tagsOf = new Map<string, string[]>();

    for (const { calendarEventId, tagId } of links) {
      const list = tagsOf.get(calendarEventId);

      if (list === undefined) {
        tagsOf.set(calendarEventId, [tagId]);
      } else {
        list.push(tagId);
      }
    }

    return tagsOf;
  }

  /**
   * The `order by` terms of the sort over `matched m`, ending in the default
   * order, with the joins they read.
   */
  private async orderMatched(
    matched: MatchedEvents,
    options: Readonly<{ index: TagIndex; sort: readonly SortLevel[] }>,
  ): Promise<{ joins: string; terms: string }> {
    const { index, sort } = options;
    const names = sort.some(({ key }) => key === "name")
      ? await this.query<{ name: string }>(
          `with matched as (${matched.sql}) select distinct m.name from matched m`,
          matched.parameters,
        )
      : [];
    const order = this.sortingService.compileOrder(sort, {
      index,
      names: names.map(({ name }) => name),
      ranks: this.sortingService.rank(this.rankFacets(index)),
    });

    return {
      joins: order.joins.join(" "),
      terms: [...order.terms, "m.start", "m.name", "m.id"].join(", "),
    };
  }

  /**
   * An event row with its tags, as the queries read it.
   */
  private toRecord(
    row: CalendarEvent,
    direct: readonly string[],
    index: TagIndex,
  ): GraphQLData<CalendarEventEntity> {
    const start = row.start.toDate();
    const end = row.end.toDate();
    const tags = direct
      .flatMap((id) => index.paths.get(id) ?? [])
      .toSorted((left, right) =>
        this.naturalOrderService.compareText(left.path, right.path),
      )
      .map((path) => ({
        depth: path.depth,
        id: path.tagKey,
        name: path.name,
        path: path.path,
        slug: index.nodes.get(path.tagId)?.slug ?? "",
      }));

    return {
      durationMinutes: Math.floor(
        (end.getTime() - start.getTime()) / MILLISECONDS_PER_MINUTE,
      ),
      end,
      id: row.id,
      name: row.name,
      note: row.note,
      start,
      startLocalDay: row.startLocalDay,
      startLocalHour: row.startLocalHour,
      tags,
      timezone: row.timezone,
    };
  }

  // 🌎 Public Methods

  /**
   * How many events matched, the first and last local day they touch, and the
   * zone of the first in the order of the sort.
   */
  public async describeMatched(
    matched: MatchedEvents,
    options: Readonly<{ index: TagIndex; sort: readonly SortLevel[] }>,
  ): Promise<MatchedDescription> {
    const [bounds] = await this.query<{
      count: string;
      first_day: null | string;
      last_day: null | string;
    }>(
      `with matched as (${matched.sql}) select count(*) as count, cast(min(m.start_local_day) as text) as first_day, cast(max(m.end_local_day) as text) as last_day from matched m`,
      matched.parameters,
    );
    const { joins, terms } = await this.orderMatched(matched, options);
    const [first] = await this.query<{ timezone: string }>(
      `with matched as (${matched.sql}) select m.timezone from matched m ${joins} order by ${terms} limit 1`,
      matched.parameters,
    );
    const firstDay = bounds?.first_day;
    const lastDay = bounds?.last_day;

    return {
      count: Number(bounds?.count ?? 0),
      days: firstDay && lastDay ? [firstDay, lastDay] : null,
      timezone: first?.timezone,
    };
  }

  /**
   * Every tag root and its tags, counting events meeting the filter.
   */
  public async findFacets(
    dates: DateRange | null,
    filter: EventFilterGroup | null,
    index: TagIndex,
  ): Promise<GraphQLData<EventFacetEntity>[]> {
    const matched = this.match(dates, filter, index);
    const scope = matched.narrowed
      ? "where l.calendar_event_id in (select m.id from matched m)"
      : "";
    const rows = await this.query<{ count: string; tag_id: string }>(
      `with matched as (${matched.sql}) select d.tag_id, count(*) as count from (select t.ancestor_id as tag_id, l.calendar_event_id from calendar_event_tags l join tag_trees t on t.descendant_id = l.tag_id ${scope} group by 1, 2) d group by d.tag_id`,
      matched.parameters,
    );
    const counts = new Map(
      rows.map(({ count, tag_id }) => [tag_id, Number(count)]),
    );

    return this.tagsService.toFacets(
      this.tagsService.toFacetRows(index, counts),
    );
  }

  /**
   * The ids of one page of the matched events, in the order of the sort, then
   * earliest first.
   */
  public async findPageIds(
    matched: MatchedEvents,
    options: Readonly<{
      index: TagIndex;
      limit: number;
      offset: number;
      sort: readonly SortLevel[];
    }>,
  ): Promise<string[]> {
    const { joins, terms } = await this.orderMatched(matched, options);
    const parameters = [...matched.parameters, options.limit, options.offset];
    const rows = await this.query<{ id: string }>(
      `with matched as (${matched.sql}) select m.id from matched m ${joins} order by ${terms} limit $${String(parameters.length - 1)}::bigint offset $${String(parameters.length)}::bigint`,
      parameters,
    );

    return rows.map(({ id }) => id);
  }

  /**
   * The most common zone of the whole dataset, or undefined when it holds no
   * event.
   */
  public async findPrimaryTimezone(): Promise<string | undefined> {
    const [zone] = await this.query<{ timezone: string }>(
      "select e.timezone from calendar_events e group by e.timezone order by count(*) desc, e.timezone limit 1",
    );

    return zone?.timezone;
  }

  /**
   * The events with the ids, in their order, with their tags; an id the
   * transactional tables no longer hold is left out.
   */
  public async findRecords(
    ids: readonly string[],
    index: TagIndex,
  ): Promise<GraphQLData<CalendarEventEntity>[]> {
    if (ids.length === 0) {
      return [];
    }

    const [rows, links] = await Promise.all([
      this.calendarEventRepository.find({ where: { id: In([...ids]) } }),
      this.calendarEventTagRepository.find({
        where: { calendarEventId: In([...ids]) },
      }),
    ]);
    const tagsOf = this.groupTagLinks(links);
    const byId = new Map(rows.map((row) => [row.id, row]));

    return ids.flatMap((id) => {
      const row = byId.get(id);

      return row === undefined
        ? []
        : [this.toRecord(row, tagsOf.get(id) ?? [], index)];
    });
  }

  /**
   * The events touching the local days and meeting the filter, as a relation
   * over `calendar_events e` for a `with matched as (...)` clause.
   */
  public match(
    dates: DateRange | null,
    filter: EventFilterGroup | null,
    index: TagIndex,
  ): MatchedEvents {
    const parameters: unknown[] = [];
    const conditions: string[] = [];
    let window: string | undefined;

    if (dates !== null) {
      parameters.push(dates[0], dates[1]);
      const overlaps = (alias: string): string =>
        `${alias}.end_local_day >= $1::date and ${alias}.start_local_day <= $2::date`;
      conditions.push(overlaps("e"));
      window = overlaps("b");
    }

    const condition = this.eventFilterSqlService.compile(
      filter,
      { index, ...(window !== undefined && { window }) },
      parameters,
    );

    if (condition !== null) {
      conditions.push(condition);
    }

    const where =
      conditions.length === 0 ? "" : ` where ${conditions.join(" and ")}`;

    return {
      narrowed: conditions.length > 0,
      parameters,
      // Only the columns read after it, so a repeated read stays small.
      sql: `select e.id, e.name, e.start, e."end", e.start_local_day, e.end_local_day, e.start_local_hour, e.timezone from calendar_events e${where}`,
    };
  }

  /**
   * Runs SQL over the analytical tables.
   */
  public async query<Row extends object>(
    sql: string,
    parameters: readonly unknown[] = [],
  ): Promise<Row[]> {
    return queryAnalytical<Row>(
      this.calendarEventRepository.manager.dataSource,
      sql,
      parameters,
    );
  }

  /**
   * Every tag root and its tags with no counts, for ranking.
   */
  public rankFacets(index: TagIndex): EventFacetEntity[] {
    return this.tagsService.toFacets(this.tagsService.toFacetRows(index));
  }
}
