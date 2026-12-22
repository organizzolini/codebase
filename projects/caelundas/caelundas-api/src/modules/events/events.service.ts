import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { FilteringService } from "../filtering/filtering.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../tags/tags.service";

import { EventRecordsService } from "./modules/event-records/event-records.service";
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
import type { GraphQLData } from "@codebase/interface";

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
    private readonly eventRecordsService: EventRecordsService,
    private readonly filteringService: FilteringService,
    private readonly groupingService: GroupingService,
    private readonly naturalOrderService: NaturalOrderService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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

    if (filter.rules.length === 0) {
      return true;
    }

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

  // 🌎 Public Methods

  /**
   * The span and zone of the whole dataset, or null when it holds no event.
   */
  public async describeDataset(): Promise<EventsDataset | null> {
    const total = await this.calendarEventRepository
      .createQueryBuilder("event")
      .select("count(event.id)", "count")
      .addSelect("min(event.start)", "start")
      .addSelect("max(event.end)", "end")
      .getRawOne<{ count: string; end: Date; start: Date }>();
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
    const test = this.filteringService.compile(filter, index);
    const events = await this.eventRecordsService.read(range, test, index);

    events.sort(
      (left, right) =>
        left.start.getTime() - right.start.getTime() ||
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
    return this.eventRecordsService.readFirst(limit, index);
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
   * Count, earliest and latest start, and busiest zone of the whole dataset, or null when empty.
   */
  public async summarizeDataset(): Promise<DatasetSummary | null> {
    const total = await this.calendarEventRepository
      .createQueryBuilder("event")
      .select("count(event.id)", "count")
      .addSelect("min(event.start)", "firstStart")
      .addSelect("max(event.start)", "lastStart")
      .getRawOne<{
        count: string;
        firstStart: Date | string;
        lastStart: Date | string;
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
      firstStart: new Date(total.firstStart),
      lastStart: new Date(total.lastStart),
      timezone,
    };
  }
}
