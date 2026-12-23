import { Injectable } from "@nestjs/common";

import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { TagsService } from "../../../../../tags/tags.service";
import { EventsService } from "../../../../events.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import {
  DATASET_SUMMARY_METRIC_SLUGS,
  DEFAULT_TIMEZONE,
} from "../../calendar-events.constants";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";
import { CalendarEventsMeasureService } from "../calendar-events-measure/calendar-events-measure.service";

import type {
  CatalogMetric,
  MetricCatalog,
} from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type { DatasetSummary, EventRecord } from "../../../../events.types";
import type {
  CalendarEventsAnswer,
  CalendarEventsInput,
  ParsedCalendarEventsInput,
  ResolvedSpan,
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
    private readonly calendarEventsInputService: CalendarEventsInputService,
    private readonly calendarEventsMeasureService: CalendarEventsMeasureService,
    private readonly measuresService: MeasuresService,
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
   * Builds the paginated eventPage for an ungrouped query.
   */
  private buildEventPage(
    events: readonly EventRecord[],
    parsed: ParsedCalendarEventsInput,
  ): NonNullable<CalendarEventsAnswer["eventPage"]> {
    const cut = this.paginationService.cut(events, parsed.page);

    return {
      nodes: this.selectionService.apply(
        cut.rows,
        parsed.selection.eventSelection,
      ),
      pageInfo: { count: cut.count, limit: cut.limit, page: cut.page },
      totalCount: cut.total,
    };
  }

  /**
   * Builds the paginated first-level groupPage for a grouped query.
   */
  private buildGroupPage(
    events: readonly EventRecord[],
    options: Readonly<{
      catalog: MetricCatalog;
      index: TagIndex;
      parsed: ParsedCalendarEventsInput;
      spanInfo: ResolvedSpan;
      timezone: string;
    }>,
  ): NonNullable<CalendarEventsAnswer["groupPage"]> {
    const { catalog, index, parsed, spanInfo, timezone } = options;
    const tree = this.groupingService.tree(
      events,
      parsed.firstLevel,
      index.keyById,
    );
    const ranks = this.sortingService.rank(
      this.eventsService.rankFacets(index),
    );
    const ordered = this.calendarEventsMeasureService.orderGroups(tree, {
      catalog,
      clipped: spanInfo.clipped,
      index,
      ranks,
      sort: parsed.sort,
      span: spanInfo.span,
      timezone,
    });
    const cut = this.paginationService.cut(ordered, parsed.page);

    return {
      nodes: cut.rows.map((node) => ({
        key: node.key,
        label: node.label,
        values: this.calendarEventsMeasureService.measureGroup(node, {
          catalog,
          clipped: spanInfo.clipped,
          columns: parsed.selection.columns,
          index,
          metrics: parsed.selection.metrics,
          span: spanInfo.span,
          spans: parsed.selection.spans,
          tags: parsed.selection.tags,
          timezone,
        }),
      })),
      pageInfo: { count: cut.count, limit: cut.limit, page: cut.page },
      totalCount: cut.total,
    };
  }

  /**
   * Whether a query asks only for unfiltered dataset span metrics on page 1 with limit 1.
   */
  private canSummarizeDataset(parsed: ParsedCalendarEventsInput): boolean {
    return (
      this.readsOneUnfilteredEvent(parsed) &&
      this.selectsOnlySummaryMetrics(parsed.selection)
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
   * Loads filtered events and applies event-level sorting for ungrouped queries.
   */
  private async loadEvents(
    parsed: ParsedCalendarEventsInput,
    index: TagIndex,
  ): Promise<EventRecord[]> {
    const found = await this.eventsService.findEvents(
      { dates: parsed.dates },
      parsed.filter,
      { grouping: parsed.firstLevel, index },
    );

    return !parsed.grouped && parsed.sort.eventLevels.length > 0
      ? this.eventsService.orderEvents(found, parsed.sort.eventLevels, index)
      : found;
  }

  /**
   * Answers an unfiltered dataset-span query in SQL without loading all events.
   */
  private async readDatasetSummary(
    parsed: ParsedCalendarEventsInput,
    index: TagIndex,
  ): Promise<CalendarEventsAnswer> {
    const summary = await this.eventsService.summarizeDataset();

    if (summary === null) {
      return {
        eventPage: {
          nodes: [],
          pageInfo: { count: 1, limit: parsed.page.limit, page: 1 },
          totalCount: 0,
        },
        groupPage: null,
        timezone: DEFAULT_TIMEZONE,
        values: this.summarizeMetricValues(parsed.selection.metrics, null),
      };
    }

    const first = await this.eventsService.findFirstEvents(
      parsed.page.limit,
      index,
    );

    return {
      eventPage: {
        nodes: this.selectionService.apply(
          first,
          parsed.selection.eventSelection,
        ),
        pageInfo: {
          count: Math.max(1, Math.ceil(summary.count / parsed.page.limit)),
          limit: parsed.page.limit,
          page: 1,
        },
        totalCount: summary.count,
      },
      groupPage: null,
      timezone: summary.timezone,
      values: this.summarizeMetricValues(parsed.selection.metrics, summary),
    };
  }

  /**
   * Evaluates a full calendarEvents query by loading matching events.
   */
  private async readEvents(
    parsed: ParsedCalendarEventsInput,
    context: Readonly<{ catalog: MetricCatalog; index: TagIndex }>,
  ): Promise<CalendarEventsAnswer> {
    const { catalog, index } = context;
    const events = await this.loadEvents(parsed, index);
    const timezone = await this.resolveTimezone(events);
    const spanInfo = this.calendarEventsMeasureService.resolveSpan(
      parsed.overlapDates,
      events,
      timezone,
    );
    const values = this.calendarEventsMeasureService.measureEvents(events, {
      catalog,
      index,
      metrics: parsed.selection.metrics,
      span: spanInfo.span,
    });

    return parsed.grouped
      ? {
          eventPage: null,
          groupPage: this.buildGroupPage(events, {
            catalog,
            index,
            parsed,
            spanInfo,
            timezone,
          }),
          timezone,
          values,
        }
      : {
          eventPage: this.buildEventPage(events, parsed),
          groupPage: null,
          timezone,
          values,
        };
  }

  /**
   * Whether a query is ungrouped, unfiltered, unsorted and pages one event.
   */
  private readsOneUnfilteredEvent(parsed: ParsedCalendarEventsInput): boolean {
    return (
      !parsed.grouped &&
      parsed.dates === null &&
      parsed.filter === null &&
      parsed.sort.eventLevels.length === 0 &&
      parsed.page.page === 1 &&
      parsed.page.limit === 1
    );
  }

  /**
   * Reads the timezone from loaded events first, querying dataset metadata only when empty.
   */
  private async resolveTimezone(
    events: readonly EventRecord[],
  ): Promise<string> {
    const loaded = events[0]?.timezone;

    if (loaded !== undefined) {
      return loaded;
    }

    const dataset = await this.eventsService.describeDataset();

    return dataset?.timezone ?? DEFAULT_TIMEZONE;
  }

  /**
   * Whether a query selects dataset span metrics and nothing else.
   */
  private selectsOnlySummaryMetrics(
    selection: ParsedCalendarEventsInput["selection"],
  ): boolean {
    return (
      selection.columns.length === 0 &&
      selection.tags.length === 0 &&
      selection.spans.length === 0 &&
      selection.metrics.length > 0 &&
      selection.metrics.every((metric) =>
        this.datasetSummaryMetrics.has(metric.slug),
      )
    );
  }

  /**
   * Maps SQL dataset summary fields to selected metric values.
   */
  private summarizeMetricValues(
    metrics: readonly CatalogMetric[],
    summary: DatasetSummary | null,
  ): CalendarEventsAnswer["values"] {
    return metrics.map((metric) => {
      if (metric.slug === "events") {
        return {
          metric: metric.slug,
          previous: null,
          value: summary?.count ?? 0,
        };
      }

      if (metric.slug === "first-start") {
        return {
          metric: metric.slug,
          previous: null,
          value: summary === null ? null : summary.firstStart.getTime(),
        };
      }

      return {
        metric: metric.slug,
        previous: null,
        value: summary === null ? null : summary.lastStart.getTime(),
      };
    });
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

    return this.canSummarizeDataset(parsed)
      ? this.readDatasetSummary(parsed, context.index)
      : this.readEvents(parsed, context);
  }
}
