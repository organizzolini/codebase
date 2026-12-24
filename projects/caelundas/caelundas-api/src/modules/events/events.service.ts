import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";
import { queryAnalytical } from "@codebase/persistence";

import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import {
  ANALYTICAL_QUERY_THREADS,
  MILLISECONDS_PER_MINUTE,
  SHORT_READ_YEARS,
} from "./events.constants";
import { EventsQueryService } from "./modules/events-query/events-query.service";

import type { DateRange, EventFilterGroup } from "../filtering/filtering.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../tags/tags.types";
import type { CalendarEventEntity } from "./events.entities";
import type { EventsStatement } from "./modules/events-query/events-query.types";
import type { CalendarEdge } from "@codebase/caelundas-db";
import type { GraphQLData } from "@codebase/interface";

/**
 * Runs the calendar's statements over the analytical tables, and reads tag
 * facets and event records.
 */
@Injectable()
export class EventsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(CalendarEvent)
    private readonly calendarEventRepository: Repository<CalendarEvent>,
    @InjectRepository(CalendarEventTag)
    private readonly calendarEventTagRepository: Repository<CalendarEventTag>,
    private readonly eventsQueryService: EventsQueryService,
    private readonly naturalOrderService: NaturalOrderService,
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
   * An instant as a date. JSON has no infinity, so an open edge is null.
   */
  private toDate(instant: CalendarEdge): Date | null {
    return typeof instant === "number" ? null : instant.toDate();
  }

  /**
   * An event row with its tags, as the queries read it.
   */
  private toRecord(
    row: CalendarEvent,
    direct: readonly string[],
    index: TagIndex,
  ): GraphQLData<CalendarEventEntity> {
    const start = this.toDate(row.start);
    const end = this.toDate(row.end);
    const tags = direct
      .flatMap((id) => index.paths.get(id) ?? [])
      .toSorted((left, right) =>
        this.naturalOrderService.compareText(left.path, right.path),
      )
      .map((path) => ({
        depth: path.depth,
        id: path.tagKey,
        name: path.name,
        names: [...path.names],
        path: path.path,
        slug: index.nodes.get(path.tagId)?.slug ?? "",
      }));

    return {
      durationMinutes:
        start === null || end === null
          ? null
          : Math.floor(
              (end.getTime() - start.getTime()) / MILLISECONDS_PER_MINUTE,
            ),
      end,
      id: row.id,
      name: row.name,
      note: row.note,
      start,
      startLocalDay: start === null ? null : row.startLocalDay,
      startLocalHour: row.startLocalHour,
      tags,
      timezone: row.timezone,
    };
  }

  /** The threads of a read bounded by the dates, ISO days that sort as text. */
  private toThreads(dates: DateRange | null): number {
    const { long, short } = ANALYTICAL_QUERY_THREADS;

    if (dates === null) {
      return long;
    }

    const [first, last] = dates;
    const year = Number(first.slice(0, 4)) + SHORT_READ_YEARS;

    const limit = `${String(year).padStart(4, "0")}${first.slice(4)}`;

    return last < limit ? short : long;
  }

  // 🌎 Public Methods

  /**
   * Every tag root and its tags, counting events meeting the filter.
   */
  public async findFacets(
    dates: DateRange | null,
    filter: EventFilterGroup | null,
    index: TagIndex,
  ): Promise<GraphQLData<EventFacetEntity>[]> {
    const rows = await this.query<{ count: string; tag_id: string }>(
      this.eventsQueryService.compileFacets(dates, filter, index),
      dates,
    );
    const counts = new Map(
      rows.map(({ count, tag_id }) => [tag_id, Number(count)]),
    );

    return this.tagsService.toFacets(
      this.tagsService.toFacetRows(index, counts),
    );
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
   * Runs a statement over the analytical tables, on more threads when the
   * dates bounding it are few enough to fit the memory cap.
   */
  public async query<Row extends object>(
    { parameters, sql }: EventsStatement,
    dates: DateRange | null,
  ): Promise<Row[]> {
    return queryAnalytical<Row>(
      this.calendarEventRepository.manager.dataSource,
      { sql, threads: this.toThreads(dates) },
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
