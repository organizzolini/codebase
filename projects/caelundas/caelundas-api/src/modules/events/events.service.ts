import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { FilteringService } from "../filtering/filtering.service";
import { GroupingService } from "../grouping/grouping.service";
import { SortingService } from "../sorting/sorting.service";
import { compareText } from "../tags/modules/natural-order/natural-order.utilities";
import { TagsService } from "../tags/tags.service";

import { DURATION, INSTANT, MILLISECONDS_PER_MINUTE } from "./events.constants";

import type { EventFilterGroup } from "../filtering/filtering.types";
import type { EventGroupLevel, GroupNode } from "../grouping/grouping.types";
import type { SortLevel } from "../sorting/sorting.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../tags/tags.types";
import type { EventsRange, EventsReadOptions } from "./events-read.types";
import type { EventsDatasetEntity } from "./events.entities";
import type { EventRecord } from "./events.types";
import type { ObjectLiteral, SelectQueryBuilder } from "typeorm";

/**
 * Reads the calendar's events, tag facets and dataset span through the
 * entities' repositories, the date facet bounding what is loaded and the
 * other facets meeting each loaded event.
 */
@Injectable()
export class EventsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(CalendarEvent)
    private readonly events: Repository<CalendarEvent>,
    @InjectRepository(CalendarEventTag)
    private readonly links: Repository<CalendarEventTag>,
    private readonly filteringService: FilteringService,
    private readonly groupingService: GroupingService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  /** One formatter a zone, which is costly to build. */
  private readonly hourFormats = new Map<string, Intl.DateTimeFormat>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The hour an instant falls in, in a zone, from 0 to 23.
   */
  private readHour(instant: Date, timezone: string): number {
    const format =
      this.hourFormats.get(timezone) ??
      new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        hourCycle: "h23",
        timeZone: timezone,
      });

    this.hourFormats.set(timezone, format);

    return Number(format.format(instant));
  }

  /**
   * Keeps the events a range names: the local days they touch, or the instants they overlap.
   */
  private restrict<Entity extends ObjectLiteral>(
    query: SelectQueryBuilder<Entity>,
    range: EventsRange,
  ): SelectQueryBuilder<Entity> {
    if (range.dates !== undefined && range.dates !== null) {
      query.andWhere(
        "event.endLocalDay >= :from and event.startLocalDay <= :to",
        { from: range.dates[0], to: range.dates[1] },
      );
    }

    if (range.period !== undefined && range.period !== null) {
      query.andWhere("event.start < :periodEnd and event.end >= :periodStart", {
        periodEnd: new Date(range.period.end),
        periodStart: new Date(range.period.start),
      });
    }

    return query;
  }

  /**
   * An event row with its tags, as the queries read it.
   */
  private toRecord(
    row: CalendarEvent,
    direct: readonly string[],
    index: TagIndex,
  ): EventRecord {
    const start = row.start.toDate();
    const end = row.end.toDate();
    const tags = direct
      .flatMap((id) => index.paths.get(id) ?? [])
      .toSorted((left, right) => compareText(left.path, right.path))
      .map((path) => ({
        depth: path.depth,
        id: path.tagId,
        name: path.name,
        path: path.path,
        slug: index.nodes.get(path.tagId)?.slug ?? "",
      }));

    return {
      allTagIds: this.tagsService.closeIds(index, direct),
      directTagIds: direct,
      durationMinutes: Math.floor(
        (end.getTime() - start.getTime()) / MILLISECONDS_PER_MINUTE,
      ),
      end,
      endLocalDay: row.endLocalDay,
      endLocalHour: this.readHour(end, row.timezone),
      groups: [],
      id: row.id,
      name: row.name,
      note: row.note,
      start,
      startLocalDay: row.startLocalDay,
      startLocalHour: row.startLocalHour,
      tags,
      temporality: start.getTime() === end.getTime() ? INSTANT : DURATION,
      timezone: row.timezone,
    };
  }

  // 🌎 Public Methods

  /**
   * The span and zone of the whole dataset, or null when it holds no event.
   */
  public async describeDataset(): Promise<EventsDatasetEntity | null> {
    const total = await this.events
      .createQueryBuilder("event")
      .select("count(event.id)", "count")
      .addSelect("min(event.start)", "start")
      .addSelect("max(event.end)", "end")
      .getRawOne<{ count: string; end: Date; start: Date }>();
    const zone = await this.events
      .createQueryBuilder("event")
      .select("event.timezone", "timezone")
      .groupBy("event.timezone")
      .orderBy("count(event.id)", "DESC")
      .addOrderBy("event.timezone", "ASC")
      .limit(1)
      .getRawOne<{ timezone: string }>();

    if (
      total === undefined ||
      Number(total.count) === 0 ||
      zone === undefined
    ) {
      return null;
    }

    return {
      count: Number(total.count),
      end: total.end,
      start: total.start,
      timezone: zone.timezone,
    };
  }

  /**
   * Events in the range and meeting the filter, earliest first, with their tags and group keys.
   */
  public async findEvents(
    range: EventsRange,
    filter: EventFilterGroup | null | undefined,
    options: EventsReadOptions,
  ): Promise<EventRecord[]> {
    const { grouping = [], index } = options;
    const [rows, links] = await Promise.all([
      this.restrict(this.events.createQueryBuilder("event"), range).getMany(),
      this.restrict(
        this.links
          .createQueryBuilder("link")
          .innerJoin("link.calendarEvent", "event"),
        range,
      ).getMany(),
    ]);
    const tagsOf = new Map<string, string[]>();

    for (const { calendarEventId, tagId } of links) {
      tagsOf.set(calendarEventId, [
        ...(tagsOf.get(calendarEventId) ?? []),
        tagId,
      ]);
    }

    const test = this.filteringService.compile(filter, index);
    const events = rows
      .map((row) => this.toRecord(row, tagsOf.get(row.id) ?? [], index))
      .filter((event) => test === null || test(event))
      .toSorted(
        (left, right) =>
          left.start.getTime() - right.start.getTime() ||
          compareText(left.name, right.name) ||
          compareText(left.id, right.id),
      );

    this.groupingService.annotate(events, grouping, index);

    return events;
  }

  /**
   * Every tag root and its tags, counting events in the range and filter.
   */
  public async findFacets(
    range: EventsRange,
    filter: EventFilterGroup | null | undefined,
    index: TagIndex,
  ): Promise<EventFacetEntity[]> {
    const events = await this.findEvents(range, filter, { index });

    return this.tagsService.toFacets(
      this.tagsService.toFacetRows(index, this.tagsService.countEvents(events)),
    );
  }

  /**
   * The groups the events in a range fall in, as a tree a level each, with every level ordered by the sort; each group counts its distinct events.
   */
  public async findGroups(
    range: EventsRange,
    filter: EventFilterGroup | null | undefined,
    options: Readonly<{
      grouping: readonly EventGroupLevel[];
      index: TagIndex;
      sort: readonly SortLevel[];
    }>,
  ): Promise<GroupNode[]> {
    const { grouping, index, sort } = options;

    if (grouping.length === 0) {
      return [];
    }

    return this.orderGroups(
      await this.findEvents(range, filter, { grouping, index }),
      sort,
      { grouping, index },
    );
  }

  /**
   * The events ordered by the sort, ties in the order they came in.
   */
  public orderEvents<Event extends EventRecord>(
    events: readonly Event[],
    sort: readonly SortLevel[],
    index: TagIndex,
  ): Event[] {
    return this.sortingService.orderEvents(
      events,
      sort,
      this.sortingService.rank(this.rankFacets(index)),
    );
  }

  /**
   * The groups the events fall in, as a tree a level each, every level ordered by the sort; each group counts its distinct events.
   */
  public orderGroups(
    events: readonly EventRecord[],
    sort: readonly SortLevel[],
    options: EventsReadOptions,
  ): GroupNode[] {
    const { grouping = [], index } = options;

    if (grouping.length === 0) {
      return [];
    }

    return this.sortingService.orderGroups(
      this.groupingService.tree(
        events,
        grouping,
        this.tagsService.nameTags(index),
      ),
      sort,
      this.sortingService.rank(this.rankFacets(index)),
    );
  }

  /**
   * Every tag root and its tags with no counts, for ranking.
   */
  public rankFacets(index: TagIndex): EventFacetEntity[] {
    return this.tagsService.toFacets(this.tagsService.toFacetRows(index));
  }
}
