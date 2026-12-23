import { Injectable } from "@nestjs/common";

import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { TagsService } from "../../../../../tags/tags.service";
import { EventsService } from "../../../../events.service";
import { DEFAULT_TIMEZONE } from "../../../events-query/events-query.constants";
import { EventsQueryService } from "../../../events-query/events-query.service";
import { DURING_FIELD_PREFIX } from "../../../grouping/grouping.constants";
import { GroupingService } from "../../../grouping/grouping.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import {
  COLUMN_METRIC_PREFIX,
  DAY_METRIC_PREFIX,
  SPAN_METRIC_PREFIX,
  TAG_METRIC_PREFIX,
} from "../../calendar-events.constants";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";

import type { MetricValueEntity } from "../../../../../metrics/metrics.entities";
import type { MetricCatalog } from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type {
  EventsQuery,
  EventsRow,
  EventsStatement,
} from "../../../events-query/events-query.types";
import type {
  CalendarEventsAnswer,
  CalendarEventsInput,
  ParsedCalendarEventsInput,
} from "../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves calendarEvents by composing filtering, grouping, sorting,
 * selection, pagination and the statements that answer them.
 */
@Injectable()
export class CalendarEventsReadService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly eventsQueryService: EventsQueryService,
    private readonly groupingService: GroupingService,
    private readonly calendarEventsInputService: CalendarEventsInputService,
    private readonly measuresService: MeasuresService,
    private readonly paginationService: PaginationService,
    private readonly selectionService: SelectionService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The page of events one statement picks, its records read for it alone.
   */
  private async buildEventPage(
    query: EventsQuery,
    options: Readonly<{
      index: TagIndex;
      parsed: ParsedCalendarEventsInput;
    }>,
  ): Promise<NonNullable<CalendarEventsAnswer["eventPage"]>> {
    const { index, parsed } = options;
    const rows = await this.run(this.eventsQueryService.compile(query));
    const total = Number(rows[0]?.["total"] ?? 0);
    const ids = rows.map((row) => String(row["id"]));
    const records = await this.eventsService.findRecords(ids, index);

    return {
      nodes: this.selectionService.apply(
        records,
        parsed.selection.eventSelection,
      ),
      pageInfo: this.paginationService.place(total, parsed.page).info,
      totalCount: total,
    };
  }

  /**
   * The page of groups the statement picked and placed, named and measured,
   * each ending with its span and day counts.
   */
  private async buildGroupPage(
    query: EventsQuery,
    options: Readonly<{
      index: TagIndex;
      parsed: ParsedCalendarEventsInput;
    }>,
  ): Promise<NonNullable<CalendarEventsAnswer["groupPage"]>> {
    const { index, parsed } = options;
    const [level] = parsed.firstLevel;
    const [rows, spans, days] = await Promise.all([
      this.run(this.eventsQueryService.compile(query)),
      // For each span, every group's events running through it.
      Promise.all(
        parsed.selection.spans.map(async (through) => {
          const counted = await this.run(
            this.eventsQueryService.compile({
              ...this.toCounted(query),
              through,
            }),
          );

          return {
            counts: new Map(
              counted.map((row) => [String(row["k0"]), Number(row["size"])]),
            ),
            metric: `${SPAN_METRIC_PREFIX}${through.first}:${through.last}`,
          };
        }),
      ),
      parsed.selection.days
        ? this.countDays(query)
        : new Map<string, GraphQLData<MetricValueEntity>[]>(),
    ]);
    const total = Number(rows[0]?.["total"] ?? 0);

    return {
      nodes: rows.map((row) => {
        const key = String(row["k0"]);
        const heading = this.groupingService.describe(level, key, index);

        return {
          key: heading.key,
          label: heading.label,
          values: [
            ...this.toValues(row, query),
            ...spans.map(({ counts, metric }) =>
              this.toValue(metric, counts.get(key) ?? 0),
            ),
            ...(days.get(key) ?? []),
          ],
        };
      }),
      pageInfo: this.paginationService.place(total, parsed.page).info,
      totalCount: total,
    };
  }

  /** Every group's events on each day they touch, in day order, by its key. */
  private async countDays(
    query: EventsQuery,
  ): Promise<Map<string, GraphQLData<MetricValueEntity>[]>> {
    const day = { field: `${DURING_FIELD_PREFIX}day`, tags: [] };
    const rows = await this.run(
      this.eventsQueryService.compile({
        ...this.toCounted(query),
        grouping: [...query.grouping, day],
      }),
    );
    const days = new Map<string, GraphQLData<MetricValueEntity>[]>();

    for (const row of rows.toSorted((left, right) =>
      String(left["k1"]).localeCompare(String(right["k1"])),
    )) {
      const key = String(row["k0"]);
      const date = String(row["k1"]).slice(`${day.field}_`.length);

      // An event open at both edges, under no dates, has no day.
      if (date !== "") {
        days.set(key, [
          ...(days.get(key) ?? []),
          this.toValue(
            `${DAY_METRIC_PREFIX}${date.replaceAll("_", "-")}`,
            Number(row["size"]),
          ),
        ]);
      }
    }

    return days;
  }

  /**
   * Loads the tag index and metric catalog once.
   */
  private async loadContext(): Promise<{
    catalog: MetricCatalog;
    index: TagIndex;
  }> {
    const [index, catalog] = await Promise.all([
      this.tagsService.index(),
      this.measuresService.getCatalog(),
    ]);

    return { catalog, index };
  }

  /** The whole filtered set's values, measured as one group. */
  private async readWhole(
    query: EventsQuery,
  ): Promise<GraphQLData<MetricValueEntity>[]> {
    if (query.metrics.length === 0) {
      return [];
    }

    const whole = {
      ...this.toCounted(query),
      grouping: [],
      metrics: query.metrics,
    };
    const [row] = await this.run(this.eventsQueryService.compile(whole));

    return this.toValues(row, whole);
  }

  /** The zone every read is in: the dataset's most common. */
  private async readZone(): Promise<string> {
    const statement = this.eventsQueryService.compileZone();
    const [row] = await this.run<{ timezone: string }>(statement);

    return row?.timezone ?? DEFAULT_TIMEZONE;
  }

  /** Runs one compiled statement. */
  private async run<T extends object = EventsRow>(
    statement: EventsStatement,
  ): Promise<T[]> {
    const { parameters, sql } = statement;

    return this.eventsService.query<T>(sql, parameters);
  }

  /** The same read of every group, only counting its events. */
  private toCounted(query: EventsQuery): EventsQuery {
    return {
      ...query,
      columns: [],
      metrics: [],
      page: null,
      sort: [],
      tags: [],
    };
  }

  /** What the page's statement compiles from. */
  private async toQuery(
    parsed: ParsedCalendarEventsInput,
    context: Readonly<{ catalog: MetricCatalog; index: TagIndex }>,
  ): Promise<EventsQuery> {
    const { catalog, index } = context;
    const { grouped, selection } = parsed;

    return {
      catalog,
      columns: grouped ? selection.columns : [],
      dates: parsed.dates,
      filter: parsed.filter,
      grouping: parsed.firstLevel,
      index,
      metrics: selection.metrics,
      page: parsed.page,
      // Each tag's place in facet order, which sorts by a tag read.
      ranks: this.sortingService.rank(this.eventsService.rankFacets(index)),
      sort: parsed.sort,
      spanDates: parsed.overlapDates,
      tags: grouped ? selection.tags : [],
      through: null,
      zone: await this.readZone(),
    };
  }

  /** A value as an answer holds it. */
  private toValue(
    metric: string,
    value: null | number,
  ): GraphQLData<MetricValueEntity> {
    return { metric, previous: null, value };
  }

  /** A row's metrics, then its distinct columns and tags. */
  private toValues(
    row: EventsRow | undefined,
    query: EventsQuery,
  ): GraphQLData<MetricValueEntity>[] {
    const count = (name: string): number => Number(row?.[name] ?? 0);

    return [
      ...query.metrics.map(({ slug }) => {
        const value = row?.[slug] ?? null;

        return this.toValue(slug, value === null ? null : Number(value));
      }),
      ...query.columns.map((column) =>
        this.toValue(
          `${COLUMN_METRIC_PREFIX}${column}`,
          count(`distinct_${column}`),
        ),
      ),
      ...query.tags.map((tag, at) =>
        this.toValue(
          `${TAG_METRIC_PREFIX}${tag}`,
          count(`distinct_tag${String(at)}`),
        ),
      ),
    ];
  }

  // 🌎 Public Methods

  /**
   * Evaluates one calendarEvents query: its page of groups or events, and the
   * whole filtered set's values beside it.
   */
  public async read(input: CalendarEventsInput): Promise<CalendarEventsAnswer> {
    const context = await this.loadContext();
    const { index } = context;
    const parsed = this.calendarEventsInputService.parse(
      input,
      index,
      context.catalog,
    );
    const query = await this.toQuery(parsed, context);
    const options = { index, parsed };
    const [values, page] = await Promise.all([
      this.readWhole(query),
      parsed.grouped
        ? this.buildGroupPage(query, options).then((groupPage) => ({
            eventPage: null,
            groupPage,
          }))
        : this.buildEventPage(query, options).then((eventPage) => ({
            eventPage,
            groupPage: null,
          })),
    ]);

    return { ...page, timezone: query.zone, values };
  }
}
