import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, LessThanOrEqual, MoreThanOrEqual, Repository } from "typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { FilteringService } from "../filtering/filtering.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { MILLISECONDS_PER_MINUTE } from "./events.constants";
import { GroupingService } from "./modules/grouping/grouping.service";
import { SortingService } from "./modules/sorting/sorting.service";

import type { DateRange, EventFilterGroup } from "../filtering/filtering.types";
import type { EventFacetEntity } from "../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../tags/tags.types";
import type {
  DatasetSummary,
  EventRecord,
  EventsDataset,
  EventsRange,
  EventsReadOptions,
} from "./events.types";
import type { SortLevel } from "./modules/sorting/sorting.types";
import type { CalendarInstant } from "@codebase/caelundas-db";
import type { GraphQLData } from "@codebase/interface";
import type { FindOptionsWhere } from "typeorm";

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
    private readonly calendarEventRepository: Repository<CalendarEvent>,
    @InjectRepository(CalendarEventTag)
    private readonly calendarEventTagRepository: Repository<CalendarEventTag>,
    private readonly filteringService: FilteringService,
    private readonly groupingService: GroupingService,
    private readonly naturalOrderService: NaturalOrderService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  /** One formatter a zone, which is costly to build. */
  private readonly hourFormats = new Map<string, Intl.DateTimeFormat>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Orders two starts, an open start (null) before every date.
   */
  private compareStarts(left: Date | null, right: Date | null): number {
    const leftTime = left === null ? Number.NEGATIVE_INFINITY : left.getTime();
    const rightTime =
      right === null ? Number.NEGATIVE_INFINITY : right.getTime();

    return leftTime < rightTime ? -1 : leftTime > rightTime ? 1 : 0;
  }

  /**
   * Counts distinct events carrying each tag or any descendant in SQL, avoiding full-table hydration.
   */
  private async countTagFacets(
    dates: DateRange | null | undefined,
  ): Promise<Map<string, number>> {
    const { schema } = this.calendarEventTagRepository.metadata;
    const table = (name: string): string =>
      schema === undefined ? `"${name}"` : `"${schema}"."${name}"`;
    const closure = `WITH RECURSIVE tag_closure(ancestor_id, descendant_id) AS (
      SELECT id, id FROM ${table("tags")}
      UNION
      SELECT edge.source_node, closure.descendant_id
      FROM ${table("tag_edges")} edge
      JOIN tag_closure closure ON closure.ancestor_id = edge.target_node
    )`;
    const rows: { count: string; tagId: string }[] =
      dates === null || dates === undefined
        ? await this.calendarEventTagRepository.query(
            `${closure}
            SELECT closure.ancestor_id AS "tagId", COUNT(DISTINCT link.calendar_event_id)::text AS "count"
            FROM ${table("calendar_event_tags")} link
            JOIN tag_closure closure ON closure.descendant_id = link.tag_id
            GROUP BY closure.ancestor_id`,
          )
        : await this.calendarEventTagRepository.query(
            `${closure}
            SELECT closure.ancestor_id AS "tagId", COUNT(DISTINCT link.calendar_event_id)::text AS "count"
            FROM ${table("calendar_event_tags")} link
            JOIN ${table("calendar_events")} event ON event.id = link.calendar_event_id
            JOIN tag_closure closure ON closure.descendant_id = link.tag_id
            WHERE event.end_local_day >= $1 AND event.start_local_day <= $2
            GROUP BY closure.ancestor_id`,
            [dates[0], dates[1]],
          );

    return new Map(rows.map(({ count, tagId }) => [tagId, Number(count)]));
  }

  /**
   * The primary timezone across stored events, or undefined when none exist.
   */
  private async findPrimaryTimezone(): Promise<string | undefined> {
    const zone = await this.calendarEventRepository
      .createQueryBuilder("event")
      .select("event.timezone", "timezone")
      .groupBy("event.timezone")
      .orderBy("count(event.id)", "DESC")
      .addOrderBy("event.timezone", "ASC")
      .limit(1)
      .getRawOne<{ timezone: string }>();

    return zone?.timezone;
  }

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
   * Whether `filter` adds no constraints beyond `dates` (empty or a single matching `date between` rule).
   */
  private isDateOnlyFilter(
    filter: EventFilterGroup | null | undefined,
    dates: DateRange | null | undefined,
  ): boolean {
    if (filter === null || filter === undefined) {
      return true;
    }

    if (filter.combinator !== "and" || filter.groups.length > 0) {
      return false;
    }

    return filter.rules.length === 0 || this.isMatchingDateRule(filter, dates);
  }

  /**
   * Whether the filter's only rule names exactly `dates`.
   */
  private isMatchingDateRule(
    filter: EventFilterGroup,
    dates: DateRange | null | undefined,
  ): boolean {
    if (filter.rules.length !== 1 || dates === null || dates === undefined) {
      return false;
    }

    const filterRange = this.filteringService.readDateRange(filter);

    return (
      filterRange !== null &&
      filterRange[0] === dates[0] &&
      filterRange[1] === dates[1]
    );
  }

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
   * The dates clipping During groups: the filter's overlap dates, else the range's dates when no filter date bounds it.
   */
  private resolveDates(
    range: EventsRange,
    filter: EventFilterGroup | null | undefined,
  ): DateRange | null {
    if (filter === null || filter === undefined) {
      return range.dates ?? null;
    }

    return (
      this.filteringService.readOverlapDateRange(filter) ??
      (this.filteringService.readBoundingDateRange(filter) === null
        ? (range.dates ?? null)
        : null)
    );
  }

  /**
   * The events a range names: the local days they touch, or the instants they overlap.
   */
  private restrict(range: EventsRange): FindOptionsWhere<CalendarEvent> {
    const { dates } = range;

    return dates === undefined || dates === null
      ? {}
      : {
          endLocalDay: MoreThanOrEqual(dates[0]),
          startLocalDay: LessThanOrEqual(dates[1]),
        };
  }

  /**
   * A stored instant as a Date, or null for an open edge: the driver hands back `-Infinity` for a start before the ephemeris data and `Infinity` for an end after it.
   */
  private toInstant(value: CalendarInstant): Date | null {
    return typeof value === "number" ? null : value.toDate();
  }

  /**
   * An event row with its tags, as the queries read it.
   */
  private toRecord(
    row: CalendarEvent,
    direct: readonly string[],
    index: TagIndex,
  ): EventRecord {
    const start = this.toInstant(row.start);
    const end = this.toInstant(row.end);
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
      allTagIds: this.tagsService.closeIds(index, direct),
      directTagIds: direct,
      durationMinutes:
        start === null || end === null
          ? null
          : Math.floor(
              (end.getTime() - start.getTime()) / MILLISECONDS_PER_MINUTE,
            ),
      end,
      endLocalDay: row.endLocalDay,
      endLocalHour: end === null ? null : this.readHour(end, row.timezone),
      groups: [],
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
   * The span and zone of the whole dataset, open edges left out, or null when it holds no event.
   */
  public async describeDataset(): Promise<EventsDataset | null> {
    const total = await this.calendarEventRepository
      .createQueryBuilder("event")
      .select("count(event.id)", "count")
      .addSelect(
        "min(event.start) filter (where isfinite(event.start))",
        "start",
      )
      .addSelect("max(event.end) filter (where isfinite(event.end))", "end")
      .getRawOne<{ count: string; end: Date | null; start: Date | null }>();
    const timezone = await this.findPrimaryTimezone();

    if (
      total === undefined ||
      Number(total.count) === 0 ||
      timezone === undefined
    ) {
      return null;
    }

    return {
      count: Number(total.count),
      end: total.end,
      start: total.start,
      timezone,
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
      this.calendarEventRepository.find({ where: this.restrict(range) }),
      this.calendarEventTagRepository.find({
        where: { calendarEvent: this.restrict(range) },
      }),
    ]);
    const tagsOf = this.groupTagLinks(links);

    const test = this.filteringService.compile(filter, index);
    const events = rows
      .map((row) => this.toRecord(row, tagsOf.get(row.id) ?? [], index))
      .filter((event) => test === null || test(event))
      .toSorted(
        (left, right) =>
          this.compareStarts(left.start, right.start) ||
          this.naturalOrderService.compareText(left.name, right.name) ||
          this.naturalOrderService.compareText(left.id, right.id),
      );

    this.groupingService.annotate(events, grouping, {
      dates: this.resolveDates(range, filter),
      index,
    });

    return events;
  }

  /**
   * Every tag root and its tags, counting events in the range and filter.
   */
  public async findFacets(
    range: EventsRange,
    filter: EventFilterGroup | null | undefined,
    index: TagIndex,
  ): Promise<GraphQLData<EventFacetEntity>[]> {
    const counts = this.isDateOnlyFilter(filter, range.dates)
      ? await this.countTagFacets(range.dates)
      : this.tagsService.countEvents(
          await this.findEvents(range, filter, { index }),
        );

    return this.tagsService.toFacets(
      this.tagsService.toFacetRows(index, counts),
    );
  }

  /**
   * Earliest events in default order, at most `limit`, with their tags.
   */
  public async findFirstEvents(
    limit: number,
    index: TagIndex,
  ): Promise<EventRecord[]> {
    const rows = await this.calendarEventRepository
      .createQueryBuilder("event")
      .orderBy("event.start", "ASC")
      .addOrderBy("event.name", "ASC")
      .addOrderBy("event.id", "ASC")
      .limit(limit)
      .getMany();

    if (rows.length === 0) {
      return [];
    }

    const links = await this.calendarEventTagRepository.find({
      where: { calendarEventId: In(rows.map((row) => row.id)) },
    });
    const tagsOf = this.groupTagLinks(links);

    return rows.map((row) =>
      this.toRecord(row, tagsOf.get(row.id) ?? [], index),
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
   * Every tag root and its tags with no counts, for ranking.
   */
  public rankFacets(index: TagIndex): EventFacetEntity[] {
    return this.tagsService.toFacets(this.tagsService.toFacetRows(index));
  }

  /**
   * Count, earliest and latest start, open ones left out, and busiest zone of the whole dataset, or null when empty.
   */
  public async summarizeDataset(): Promise<DatasetSummary | null> {
    const total = await this.calendarEventRepository
      .createQueryBuilder("event")
      .select("count(event.id)", "count")
      .addSelect(
        "min(event.start) filter (where isfinite(event.start))",
        "firstStart",
      )
      .addSelect(
        "max(event.start) filter (where isfinite(event.start))",
        "lastStart",
      )
      .getRawOne<{
        count: string;
        firstStart: Date | null;
        lastStart: Date | null;
      }>();
    const timezone = await this.findPrimaryTimezone();

    if (
      total === undefined ||
      Number(total.count) === 0 ||
      timezone === undefined
    ) {
      return null;
    }

    return {
      count: Number(total.count),
      firstStart: total.firstStart,
      lastStart: total.lastStart,
      timezone,
    };
  }
}
