import { BadRequestException, Injectable } from "@nestjs/common";

import { CalendarEventsService } from "../../../events/modules/calendar-events/calendar-events.service";
import { FilteringService } from "../../../events/modules/filtering/filtering.service";
import { FilterableService } from "../../../events/modules/filtering/modules/filterable/filterable.service";
import { GroupingService } from "../../../events/modules/grouping/grouping.service";
import { GroupableService } from "../../../events/modules/grouping/modules/groupable/groupable.service";
import { GroupingLabelsService } from "../../../events/modules/grouping/modules/grouping-labels/grouping-labels.service";
import { TagsService } from "../../../events/modules/tags/tags.service";
import { FactsService } from "../facts/facts.service";
import { MeasuresService } from "../measures/measures.service";
import { MeasureRegistryService } from "../measures/modules/measure-registry/measure-registry.service";
import { MetricsRowsService } from "../metrics-rows/metrics-rows.service";
import { MetricsTreeService } from "../metrics-tree/metrics-tree.service";

import type { DateRange } from "../../../events/modules/filtering/filtering.types";
import type { CatalogMetric, MetricCatalog } from "../measures/measures.types";
import type { MeasuredSpan } from "../measures/modules/measure-registry/measure-registry.types";
import type {
  MetricsMeasurer,
  MetricsRows,
  MetricsSpan,
  MetricsSpans,
} from "../metrics-rows/metrics-rows.types";
import type {
  MeasuredMetrics,
  MetricsQuery,
  MetricsRequest,
} from "./metrics-read.types";

/**
 * Measures the events that meet a filter, whose date rule names the days, over
 * the whole set and over the tree of groups a grouping makes of them.
 */
@Injectable()
export class MetricsReadService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: CalendarEventsService,
    private readonly factsService: FactsService,
    private readonly filterableService: FilterableService,
    private readonly filteringService: FilteringService,
    private readonly groupableService: GroupableService,
    private readonly groupingService: GroupingService,
    private readonly labelsService: GroupingLabelsService,
    private readonly measuresService: MeasuresService,
    private readonly registry: MeasureRegistryService,
    private readonly tagsService: TagsService,
    private readonly rowsService: MetricsRowsService,
    private readonly treeService: MetricsTreeService,
  ) {}

  // 🔐 Private Fields

  /** The zone read when the dataset holds no event. */
  private readonly defaultTimezone = "UTC";

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The instants of a group's days in the zone, never outside the span measured.
   */
  private clipDays(
    days: DateRange,
    options: Readonly<{
      span: MetricsSpan;
      spans: Map<string, MeasuredSpan>;
      timezone: string;
    }>,
  ): MeasuredSpan {
    const { span, spans, timezone } = options;
    const id = days.join("/");
    const known = spans.get(id);

    if (known !== undefined) {
      return known;
    }

    const start = Math.max(
      span.start,
      this.rowsService.readZonedStart(days[0], timezone),
    );
    const end = Math.min(
      span.end,
      this.rowsService.readZonedStart(
        this.rowsService.shiftDay(days[1], 1),
        timezone,
      ),
    );
    const clipped = { end: Math.max(start, end), start };

    spans.set(id, clipped);

    return clipped;
  }

  /**
   * Measures a span in the database from the facts when they answer the query: whole days, a filter of only the date rule, and at most one calendar field to group by. Null when they do not.
   */
  private async measureFacts(
    query: MetricsQuery,
    options: Readonly<{
      catalog: MetricCatalog;
      metrics: readonly CatalogMetric[];
      slot: number;
      span: MetricsSpan;
    }>,
  ): Promise<null | { rows: MetricsRows; total: (null | number)[] }> {
    const { catalog, metrics, slot, span } = options;
    const field = this.factsService.readField(query.filter, query.grouping);

    if (
      field === undefined ||
      !this.factsService.canMeasure({ catalog, metrics })
    ) {
      return null;
    }

    const { groups, total } = await this.factsService.measure({
      catalog,
      dates: span.dates,
      field,
      metrics,
    });

    return {
      rows: {
        children: [],
        levels: [
          groups.map(({ key, values }) => ({
            id: `/0:${key}`,
            key,
            label: this.labelsService.formatDerivedKey(field ?? "", key),
            parentId: "",
            path: null,
            rank: null,
            slot,
            values,
          })),
        ].slice(0, query.grouping.length),
      },
      total,
    };
  }

  /**
   * Reads the events of one span and measures the whole set and every group.
   */
  private async measureSpan(
    query: MetricsQuery,
    options: Readonly<{
      catalog: MetricCatalog;
      metrics: readonly CatalogMetric[];
      names: ReadonlyMap<string, string>;
      slot: number;
      span: MetricsSpan;
      timezone: string;
    }>,
  ): Promise<{ rows: MetricsRows; total: (null | number)[] }> {
    const { catalog, metrics, names, slot, span, timezone } = options;
    const measured = await this.measureFacts(query, options);

    if (measured !== null) {
      return measured;
    }

    const events = await this.eventsService.findEvents(
      { dates: span.dates },
      this.filteringService.moveDateRange(query.filter, span.dates),
      { grouping: query.grouping, index: query.index },
    );
    // A grouping can repeat one day under many tags, so each is converted once.
    const spans = new Map<string, MeasuredSpan>();
    const measure: MetricsMeasurer = (group, days) =>
      metrics.map((metric) =>
        this.registry.evaluate(metric.expression, catalog, (each) =>
          this.registry.aggregate(each, group, {
            index: query.index,
            isPeriod: days !== undefined,
            span:
              days === undefined
                ? { end: span.end, start: span.start }
                : this.clipDays(days, { span, spans, timezone }),
            tagRoot: query.tagRoot,
          }),
        ),
      );

    return {
      rows: this.rowsService.collectRows(
        this.groupingService.tree(events, query.grouping, {
          keys: query.index.keyById,
          names,
        }),
        {
          index: query.index,
          levels: query.grouping.length,
          measure,
          slot,
        },
      ),
      total: measure(events),
    };
  }

  /**
   * The spans the date rule names, with the zone of the dataset they are read in.
   */
  private async resolveSpans(
    query: MetricsQuery,
  ): Promise<{ spans: MetricsSpans; timezone: string }> {
    const dataset = await this.eventsService.describeDataset();
    const timezone = dataset?.timezone ?? this.defaultTimezone;
    const spans = this.rowsService.toSpans(
      this.filteringService.readDateRange(query.filter),
      timezone,
      query.compareToPrevious,
    );

    if (spans === null) {
      throw new BadRequestException(
        "A date filter is required: add the date rule, with the first and last day, to the filter.",
      );
    }

    return { spans, timezone };
  }

  // 🌎 Public Methods

  /**
   * The metrics over every matching event and over each group of the tree.
   */
  public async findMetrics(query: MetricsQuery): Promise<MeasuredMetrics> {
    const catalog = await this.measuresService.getCatalog();
    const metrics = this.measuresService.resolveMetrics(catalog, query.metrics);
    const { spans, timezone } = await this.resolveSpans(query);
    const names = this.tagsService.nameTags(query.index);
    const options = { catalog, metrics, names, timezone };
    const current = await this.measureSpan(query, {
      ...options,
      slot: 0,
      span: spans.current,
    });
    const previous =
      spans.previous === null
        ? null
        : await this.measureSpan(query, {
            ...options,
            slot: 1,
            span: spans.previous,
          });

    return {
      groups: this.treeService.buildMetricTree({
        children: [
          ...current.rows.children,
          ...(previous?.rows.children ?? []),
        ],
        compare: previous !== null,
        levels: query.grouping,
        metrics,
        rows: current.rows.levels.map((rows, level) => [
          ...rows,
          ...(previous?.rows.levels[level] ?? []),
        ]),
      }),
      timezone,
      total: this.treeService.toMetricValues(metrics, {
        compare: previous !== null,
        current: current.total,
        previous: previous?.total,
      }),
    };
  }

  /**
   * What the service measures: the filter and grouping of an input cleaned of what the menus leave out.
   */
  public async toQuery(input: MetricsRequest): Promise<MetricsQuery> {
    const index = await this.tagsService.index();
    const { levels } = this.groupableService.sanitize(
      index,
      input.grouping ?? undefined,
    );

    return {
      compareToPrevious: input.compareToPrevious === true,
      filter: this.filteringService.parse(
        this.filterableService.sanitize(input.filter, index),
      ),
      grouping: this.groupingService.parse({ levels }),
      index,
      metrics: input.metrics,
      tagRoot:
        input.tagRoot === null || input.tagRoot === undefined
          ? null
          : (index.idByKey.get(input.tagRoot) ?? ""),
    };
  }
}
