import { Injectable } from "@nestjs/common";

import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { NaturalOrderService } from "../../../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../../../tags/tags.service";
import { EventsService } from "../../../../events.service";
import { EventsQueryService } from "../../../events-query/events-query.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import { DATASET_SUMMARY_METRIC_SLUGS } from "../../calendar-events.constants";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";
import { CalendarEventsMeasureService } from "../calendar-events-measure/calendar-events-measure.service";

import type { MetricCatalog } from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type {
  EventsQuery,
  EventsRow,
} from "../../../events-query/events-query.types";
import type { GroupMeasures } from "../../../grouping/grouping.types";
import type { TagRanks } from "../../../sorting/sorting.types";
import type {
  CalendarEventsAnswer,
  CalendarEventsInput,
  MeasureContext,
  ParsedCalendarEventsInput,
} from "../../calendar-events.types";

/**
 * Serves calendarEvents by composing filtering, grouping, sorting,
 * selection, pagination and metric evaluation.
 */
@Injectable()
export class CalendarEventsReadService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly eventsQueryService: EventsQueryService,
    private readonly groupingService: GroupingService,
    private readonly calendarEventsInputService: CalendarEventsInputService,
    private readonly calendarEventsMeasureService: CalendarEventsMeasureService,
    private readonly measuresService: MeasuresService,
    private readonly naturalOrderService: NaturalOrderService,
    private readonly paginationService: PaginationService,
    private readonly selectionService: SelectionService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  private readonly datasetSummaryMetrics = new Set<string>(
    DATASET_SUMMARY_METRIC_SLUGS,
  );

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The page of events the statement picked, its records read for it alone.
   */
  private async buildEventPage(
    rows: readonly EventsRow[],
    options: Readonly<{
      index: TagIndex;
      parsed: ParsedCalendarEventsInput;
      total: number;
    }>,
  ): Promise<NonNullable<CalendarEventsAnswer["eventPage"]>> {
    const { index, parsed, total } = options;
    const ids = rows
      .filter((row) => row["part"] === "event")
      .toSorted((left, right) => Number(left["n"]) - Number(right["n"]))
      .map((row) => String(row["id"]));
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
   * The first-level groups of the matched events, named, ordered and paged.
   */
  private buildGroupPage(
    measured: ReadonlyMap<string, GroupMeasures>,
    options: Readonly<{
      index: TagIndex;
      parsed: ParsedCalendarEventsInput;
      ranks: TagRanks;
    }>,
  ): NonNullable<CalendarEventsAnswer["groupPage"]> {
    const { index, parsed, ranks } = options;
    const [level] = parsed.firstLevel;
    const nodes = [...measured]
      .map(([key, measures]) => ({
        ...this.groupingService.describe(level, key, index),
        ...measures,
      }))
      .toSorted((left, right) =>
        this.naturalOrderService.compareNaturalPaths(left.rank, right.rank),
      );
    const cut = this.paginationService.cut(
      this.calendarEventsMeasureService.orderGroups(nodes, parsed.sort, ranks),
      parsed.page,
    );

    return {
      nodes: cut.rows.map(({ key, label, values }) => ({ key, label, values })),
      pageInfo: { count: cut.count, limit: cut.limit, page: cut.page },
      totalCount: cut.total,
    };
  }

  /**
   * Whether a query asks only for unfiltered dataset span metrics on page 1
   * with limit 1, which reads in the dataset's most common zone.
   */
  private isDatasetSummary(parsed: ParsedCalendarEventsInput): boolean {
    return (
      !parsed.grouped &&
      parsed.dates === null &&
      parsed.filter === null &&
      parsed.sort.eventLevels.length === 0 &&
      parsed.page.page === 1 &&
      parsed.page.limit === 1 &&
      parsed.selection.columns.length === 0 &&
      parsed.selection.tags.length === 0 &&
      parsed.selection.spans.length === 0 &&
      parsed.selection.metrics.length > 0 &&
      parsed.selection.metrics.every((metric) =>
        this.datasetSummaryMetrics.has(metric.slug),
      )
    );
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

  /** Each tag's place in facet order, which sorts by a tag read. */
  private rankTags(index: TagIndex): TagRanks {
    return this.sortingService.rank(this.eventsService.rankFacets(index));
  }

  /**
   * Evaluates a calendarEvents query with one statement over the analytical
   * tables.
   */
  private async readEvents(
    parsed: ParsedCalendarEventsInput,
    context: Readonly<{ catalog: MetricCatalog; index: TagIndex }>,
  ): Promise<CalendarEventsAnswer> {
    const { index } = context;
    const ranks = this.rankTags(index);
    const query = await this.toQuery(parsed, context, ranks);
    const { columns, rows } = await this.runStatement(query);
    const header = rows.find((row) => row["part"] === "header");
    const { groups, whole } = this.calendarEventsMeasureService.measure(
      rows,
      this.toMeasureContext(parsed, {
        catalog: context.catalog,
        header,
        query,
        statementColumns: columns,
      }),
    );
    const answer = {
      timezone: String(header?.["zone"]),
      values: whole.values,
    };

    if (parsed.grouped) {
      const groupPage = this.buildGroupPage(groups, { index, parsed, ranks });

      return { ...answer, eventPage: null, groupPage };
    }

    const eventPage = await this.buildEventPage(rows, {
      index,
      parsed,
      total: Number(header?.["total"]),
    });

    return { ...answer, eventPage, groupPage: null };
  }

  /** Runs the one statement, naming the column of each measured value. */
  private async runStatement(query: EventsQuery): Promise<{
    columns: ReadonlyMap<string, string>;
    rows: EventsRow[];
  }> {
    const { columns, parameters, sql } = this.eventsQueryService.compile(query);
    const rows = await this.eventsService.query<EventsRow>(sql, parameters);

    return { columns, rows };
  }

  /** What the statement's measured rows are read with. */
  private toMeasureContext(
    parsed: ParsedCalendarEventsInput,
    options: Readonly<{
      catalog: MetricCatalog;
      header: EventsRow | undefined;
      query: EventsQuery;
      statementColumns: ReadonlyMap<string, string>;
    }>,
  ): MeasureContext {
    const { catalog, header, query, statementColumns } = options;

    return {
      catalog,
      columns: query.columns,
      isSpanned: query.group?.isSpanned === true,
      metrics: parsed.selection.metrics,
      sortMetrics: parsed.sort.sortMetrics,
      sortTags: parsed.sort.eventLevels.flatMap(({ key, tag = "" }) =>
        key === "tag" ? [tag] : [],
      ),
      span: {
        end: Number(header?.["span_end"] ?? 0),
        start: Number(header?.["span_start"] ?? 0),
      },
      spans: query.spans,
      statementColumns,
      tags: query.tags,
    };
  }

  /**
   * What the one statement compiles from. A grouped read counts and sorts its
   * groups; an ungrouped one reads every name only to sort events by it.
   */
  private async toQuery(
    parsed: ParsedCalendarEventsInput,
    context: Readonly<{ catalog: MetricCatalog; index: TagIndex }>,
    ranks: TagRanks,
  ): Promise<EventsQuery> {
    const { catalog, index } = context;
    const [level] = parsed.firstLevel;
    const byName = parsed.sort.eventLevels.some(({ key }) => key === "name");
    const names =
      level === undefined && byName ? await this.eventsService.listNames() : [];

    return {
      columns: level === undefined ? [] : parsed.selection.columns,
      dates: parsed.dates,
      filter: parsed.filter,
      group:
        level === undefined
          ? null
          : {
              days: parsed.selection.days,
              isSpanned: this.calendarEventsMeasureService.isSpanned(level),
              level,
            },
      index,
      measures: this.measuresService.collectMeasures(
        [...parsed.selection.metrics, ...parsed.sort.sortMetrics],
        catalog,
      ),
      names,
      page: parsed.page,
      ranks,
      sort: parsed.sort.eventLevels,
      spanDates: parsed.overlapDates,
      spans: level === undefined ? [] : parsed.selection.spans,
      tags: level === undefined ? [] : parsed.selection.tags,
      zone: this.isDatasetSummary(parsed) ? "primary" : "first",
    };
  }

  // 🌎 Public Methods

  /**
   * Evaluates one calendarEvents query and returns its paged groups or events.
   */
  public async read(input: CalendarEventsInput): Promise<CalendarEventsAnswer> {
    const context = await this.loadContext();
    const parsed = this.calendarEventsInputService.parse(
      input,
      context.index,
      context.catalog,
    );

    return this.readEvents(parsed, context);
  }
}
