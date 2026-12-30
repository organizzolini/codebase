import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";

import { CalendarEvent, CalendarEventAttribute } from "@codebase/caelundas-db";
import { AnalyticalIngestService } from "@codebase/persistence";

import { NaturalOrderService } from "../attributes/modules/natural-order/natural-order.service";

import {
  ANALYTICAL_QUERY_THREADS,
  MILLISECONDS_PER_MINUTE,
} from "./events.constants";
import { EventsQueryService } from "./modules/events-query/events-query.service";

import type { AttributeIndex } from "../attributes/attributes.types";
import type { DateRange } from "../filtering/filtering.types";
import type { CalendarEventEntity } from "./events.entities";
import type { EventsStatement } from "./modules/events-query/events-query.types";
import type { CalendarEdge } from "@codebase/caelundas-db";
import type { GraphQLData } from "@codebase/interface";
import type { QuerySqlNode } from "@codebase/persistence";

/**
 * Runs the calendar's statements over the analytical tables, and reads attribute
 * counts and event records.
 */
@Injectable()
export class EventsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(CalendarEvent)
    private readonly calendarEventRepository: Repository<CalendarEvent>,
    @InjectRepository(CalendarEventAttribute)
    private readonly calendarEventAttributeRepository: Repository<CalendarEventAttribute>,
    private readonly eventsQueryService: EventsQueryService,
    private readonly naturalOrderService: NaturalOrderService,
    private readonly analyticalIngestService: AnalyticalIngestService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Groups event-attribute link rows by event id in linear time.
   */
  private groupAttributeLinks(
    links: readonly CalendarEventAttribute[],
  ): Map<string, string[]> {
    const attributesOf = new Map<string, string[]>();

    for (const { attributeId, calendarEventId } of links) {
      const list = attributesOf.get(calendarEventId);

      if (list === undefined) {
        attributesOf.set(calendarEventId, [attributeId]);
      } else {
        list.push(attributeId);
      }
    }

    return attributesOf;
  }

  /**
   * An instant as a date. JSON has no infinity, so an open edge is null.
   */
  private toDate(instant: CalendarEdge): Date | null {
    return typeof instant === "number" ? null : instant.toDate();
  }

  /**
   * An event row with its attributes, as the queries read it.
   */
  private toRecord(
    row: CalendarEvent,
    direct: readonly string[],
    index: AttributeIndex,
  ): GraphQLData<CalendarEventEntity> {
    const start = this.toDate(row.start);
    const end = this.toDate(row.end);
    const attributes = direct
      .flatMap((id) => {
        const path = index.paths.get(id);

        return path === undefined
          ? []
          : [{ path, slug: index.nodes.get(id)?.slug ?? "" }];
      })
      .toSorted((left, right) =>
        this.naturalOrderService.compareText(left.path.path, right.path.path),
      )
      .map(({ path, slug }) => ({
        depth: path.names.length - 1,
        id: path.attributeKey,
        name: path.name,
        names: [...path.names],
        path: path.path,
        slug,
      }));

    return {
      attributes,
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
      timezone: row.timezone,
    };
  }

  // 🌎 Public Methods

  /** The events meeting the filter that hold each attribute, by its id. */
  public async countAttributes(
    dates: DateRange | null,
    filter: null | QuerySqlNode,
    index: AttributeIndex,
  ): Promise<Map<string, number>> {
    const rows = await this.query<{ attribute_id: string; count: string }>(
      await this.eventsQueryService.compileAttributeCounts({
        dates,
        filter,
        index,
      }),
    );

    return new Map(
      rows.map(({ attribute_id, count }) => [attribute_id, Number(count)]),
    );
  }

  /**
   * The events with the ids, in their order, with their attributes; an id the
   * transactional tables no longer hold is left out.
   */
  public async findRecords(
    ids: readonly string[],
    index: AttributeIndex,
  ): Promise<GraphQLData<CalendarEventEntity>[]> {
    if (ids.length === 0) {
      return [];
    }

    const [rows, links] = await Promise.all([
      this.calendarEventRepository.find({ where: { id: In([...ids]) } }),
      this.calendarEventAttributeRepository.find({
        where: { calendarEventId: In([...ids]) },
      }),
    ]);
    const attributesOf = this.groupAttributeLinks(links);
    const byId = new Map(rows.map((row) => [row.id, row]));

    return ids.flatMap((id) => {
      const row = byId.get(id);

      return row === undefined
        ? []
        : [this.toRecord(row, attributesOf.get(id) ?? [], index)];
    });
  }

  /**
   * Runs SQL over the analytical tables.
   */
  public async query<Row extends object>({
    parameters,
    sort,
    sql,
  }: EventsStatement): Promise<Row[]> {
    return this.analyticalIngestService.query<Row>(
      this.calendarEventRepository.manager.dataSource,
      { sort, sql, threads: ANALYTICAL_QUERY_THREADS },
      parameters,
    );
  }
}
