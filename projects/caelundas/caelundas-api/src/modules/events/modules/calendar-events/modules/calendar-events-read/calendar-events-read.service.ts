import { Injectable } from "@nestjs/common";

import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { NaturalOrderService } from "../../../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../../../tags/tags.service";
import { EventsService } from "../../../../events.service";
import { DURING_FIELD_PREFIX } from "../../../grouping/grouping.constants";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupingSqlService } from "../../../grouping/modules/grouping-sql/grouping-sql.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import {
  DATASET_SUMMARY_METRIC_SLUGS,
  DEFAULT_TIMEZONE,
} from "../../calendar-events.constants";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";
import { CalendarEventsMeasureService } from "../calendar-events-measure/calendar-events-measure.service";

import type { MetricCatalog } from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type { MatchedEvents } from "../../../../events.types";
import type { EventGroupLevel } from "../../../grouping/grouping.types";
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
    private readonly groupingService: GroupingService,
    private readonly groupingSqlService: GroupingSqlService,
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
   * The page of events a query asked for, its records read for it alone.
   */
  private async buildEventPage(
    matched: MatchedEvents,
    options: Readonly<{
      index: TagIndex;
      parsed: ParsedCalendarEventsInput;
      total: number;
    }>,
  ): Promise<NonNullable<CalendarEventsAnswer["eventPage"]>> {
    const { index, parsed, total } = options;
    const { info, offset } = this.paginationService.place(total, parsed.page);
    const ids = await this.eventsService.findPageIds(matched, {
      index,
      limit: info.limit,
      offset,
      sort: parsed.sort.eventLevels,
    });
    const records = await this.eventsService.findRecords(ids, index);

    return {
      nodes: this.selectionService.apply(
        records,
        parsed.selection.eventSelection,
      ),
      pageInfo: info,
      totalCount: total,
    };
  }

  /**
   * The first-level groups of the matched events, measured, ordered and paged.
   */
  private async buildGroupPage(
    context: MeasureContext,
    options: Readonly<{ parsed: ParsedCalendarEventsInput; ranks: TagRanks }>,
  ): Promise<NonNullable<CalendarEventsAnswer["groupPage"]>> {
    const { parsed, ranks } = options;
    const [level] = parsed.firstLevel;
    const measured = await this.calendarEventsMeasureService.measure(context);
    const nodes = [...measured]
      .map(([key, measures]) => ({
        ...this.groupingService.describe(level, key, context.index),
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
   * The relation of each event's days, its parameters after the grouping's,
   * which the other statements must not be bound.
   */
  private compileDays(
    window: Parameters<GroupingSqlService["compile"]>[1],
    grouped: readonly unknown[],
  ): MeasureContext["days"] {
    const parameters = [...grouped];
    const [sql = ""] = this.groupingSqlService.compile(
      [{ field: `${DURING_FIELD_PREFIX}day`, tags: [] }],
      window,
      parameters,
    );

    return { parameters, sql };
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
      parsed.selection.metrics.length > 0 &&
      parsed.selection.metrics.every((metric) =>
        this.datasetSummaryMetrics.has(metric.slug),
      )
    );
  }

  /** Each tag a group sort reads, with each tag's place under it. */
  private listSortPlaces(
    parsed: ParsedCalendarEventsInput,
    index: TagIndex,
    ranks: TagRanks,
  ): MeasureContext["places"] {
    const tags = parsed.sort.groupLevels.flatMap((entry) =>
      entry.kind === "standard" && entry.level.key === "tag"
        ? [entry.level.tag ?? ""]
        : [],
    );

    return new Map(
      tags.map((tag) => [
        tag,
        this.sortingService.listPlaces(tag, index, ranks),
      ]),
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

  /**
   * Matches the events a query asks for and measures them whole: what every
   * page of the answer reads.
   */
  private async measureWhole(
    parsed: ParsedCalendarEventsInput,
    context: Readonly<{ catalog: MetricCatalog; index: TagIndex }>,
  ): Promise<{ count: number; measureContext: MeasureContext }> {
    const { catalog, index } = context;
    const matched = this.eventsService.match(
      parsed.dates,
      parsed.filter,
      index,
    );
    const described = await this.eventsService.describeMatched(matched, {
      index,
      sort: parsed.grouped ? [] : parsed.sort.eventLevels,
    });
    const timezone = await this.resolveTimezone(parsed, described.timezone);
    const spanInfo = this.calendarEventsMeasureService.resolveSpan(
      parsed.overlapDates,
      described.days,
      timezone,
    );

    return {
      count: described.count,
      measureContext: {
        catalog,
        columns: [],
        days: null,
        index,
        isSpanned: false,
        matched,
        metrics: parsed.selection.metrics,
        places: new Map(),
        relation: null,
        sortMetrics: [],
        spanInfo,
        tags: [],
        timezone,
      },
    };
  }

  /**
   * Evaluates a calendarEvents query in SQL over the analytical tables.
   */
  private async readEvents(
    parsed: ParsedCalendarEventsInput,
    context: Readonly<{ catalog: MetricCatalog; index: TagIndex }>,
  ): Promise<CalendarEventsAnswer> {
    const { count, measureContext } = await this.measureWhole(parsed, context);
    const { index, matched, timezone } = measureContext;
    const whole =
      await this.calendarEventsMeasureService.measure(measureContext);
    const values = whole.get("")?.values ?? [];
    const [level] = parsed.firstLevel;

    if (level === undefined) {
      const eventPage = await this.buildEventPage(matched, {
        index,
        parsed,
        total: count,
      });

      return { eventPage, groupPage: null, timezone, values };
    }

    const groupPage = await this.readGroupPage(measureContext, level, parsed);

    return { eventPage: null, groupPage, timezone, values };
  }

  /** Groups the matched events by the first level and pages the groups. */
  private async readGroupPage(
    measureContext: MeasureContext,
    level: EventGroupLevel,
    parsed: ParsedCalendarEventsInput,
  ): Promise<NonNullable<CalendarEventsAnswer["groupPage"]>> {
    const { index, matched } = measureContext;
    const ranks = this.sortingService.rank(
      this.eventsService.rankFacets(index),
    );
    const parameters = [...matched.parameters];
    const window = { dates: parsed.overlapDates, index };
    const [relation = null] = this.groupingSqlService.compile(
      [level],
      window,
      parameters,
    );

    return this.buildGroupPage(
      {
        ...measureContext,
        columns: parsed.selection.columns,
        days: parsed.selection.days
          ? this.compileDays(window, parameters)
          : null,
        isSpanned: this.calendarEventsMeasureService.isSpanned(level),
        matched: { ...matched, parameters },
        places: this.listSortPlaces(parsed, index, ranks),
        relation,
        sortMetrics: parsed.sort.sortMetrics,
        tags: parsed.selection.tags,
      },
      { parsed, ranks },
    );
  }

  /**
   * The zone a query reads in: the first matched event's, or the dataset's most
   * common one for a dataset summary and when none matched.
   */
  private async resolveTimezone(
    parsed: ParsedCalendarEventsInput,
    first: string | undefined,
  ): Promise<string> {
    const own = this.isDatasetSummary(parsed) ? undefined : first;

    return (
      own ??
      (await this.eventsService.findPrimaryTimezone()) ??
      DEFAULT_TIMEZONE
    );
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
