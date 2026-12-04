import { BadRequestException, Injectable } from "@nestjs/common";

import { EventsService } from "../events/events.service";
import { FactsService } from "../facts/facts.service";
import { FilteringService } from "../filtering/filtering.service";
import { GroupingService } from "../grouping/grouping.service";
import { MeasuresService } from "../measures/measures.service";
import { MeasureRegistryService } from "../measures/modules/registry/measure-registry.service";
import { TagsService } from "../tags/tags.service";

import { DEFAULT_TIMEZONE } from "./metrics.constants";
import { MetricsRowsService } from "./modules/rows/metrics-rows.service";
import { MetricsTreeService } from "./modules/tree/metrics-tree.service";

import type { CatalogMetric, MetricCatalog } from "../measures/measures.types";
import type {
  MetricsMeasurer,
  MetricsQuery,
  MetricsRows,
  MetricsSpan,
} from "./metrics.types";
import type { MetricsResultEntity } from "./modules/results/metrics-result.entities";

/**
 * Measures the events that meet a filter, whose date rule is the period, over
 * the whole set and over the tree of groups a grouping makes of them.
 */
@Injectable()
export class MetricsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly factsService: FactsService,
    private readonly filteringService: FilteringService,
    private readonly groupingService: GroupingService,
    private readonly measuresService: MeasuresService,
    private readonly registry: MeasureRegistryService,
    private readonly tagsService: TagsService,
    private readonly rowsService: MetricsRowsService,
    private readonly treeService: MetricsTreeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Measures a span in the database from the facts when they answer the query: whole days, a filter of only the date rule, and at most one calendar field to group by. Null when they do not.
   */
  private async measureFacts(
    query: MetricsQuery,
    options: Readonly<{
      catalog: MetricCatalog;
      metrics: readonly CatalogMetric[];
      period: number;
      span: MetricsSpan;
    }>,
  ): Promise<null | { rows: MetricsRows; total: (null | number)[] }> {
    const { catalog, metrics, period, span } = options;
    const field = this.factsService.readField(query.filter, query.grouping);

    if (
      span.dates === null ||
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
            label: null,
            parentId: "",
            path: null,
            period,
            rank: null,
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
      period: number;
      span: MetricsSpan;
    }>,
  ): Promise<{ rows: MetricsRows; total: (null | number)[] }> {
    const { catalog, metrics, names, period, span } = options;
    const measured = await this.measureFacts(query, options);

    if (measured !== null) {
      return measured;
    }

    const events = await this.eventsService.findEvents(
      span.dates === null
        ? { period: { end: new Date(span.end), start: new Date(span.start) } }
        : { dates: span.dates },
      span.dates === null
        ? query.filter
        : this.filteringService.moveDateRange(query.filter, span.dates),
      { grouping: query.grouping, index: query.index },
    );
    const measure: MetricsMeasurer = (group) =>
      metrics.map((metric) =>
        this.registry.evaluate(metric.expression, catalog, (each) =>
          this.registry.aggregate(each, group, {
            index: query.index,
            period: { end: span.end, start: span.start },
            tagRoot: query.tagRoot,
          }),
        ),
      );

    return {
      rows: this.rowsService.collectRows(
        this.groupingService.tree(events, query.grouping, names),
        {
          index: query.index,
          levels: query.grouping.length,
          measure,
          period,
        },
      ),
      total: measure(events),
    };
  }

  // 🌎 Public Methods

  /**
   * The metrics over every matching event and over each group of the tree.
   */
  public async findMetrics(query: MetricsQuery): Promise<MetricsResultEntity> {
    const catalog = await this.measuresService.getCatalog();
    const metrics = this.measuresService.resolveMetrics(catalog, query.metrics);
    const dataset = await this.eventsService.describeDataset();
    const timezone = dataset?.timezone ?? DEFAULT_TIMEZONE;
    const spans = this.rowsService.toSpans(
      {
        dates: this.filteringService.readDateRange(query.filter),
        period: query.period,
      },
      timezone,
      query.compareToPrevious,
    );

    if (spans === null) {
      throw new BadRequestException(
        "A date filter is required: add the date rule, with the first and last day, to the filter.",
      );
    }

    const names = this.tagsService.nameTags(query.index);
    const options = { catalog, metrics, names };
    const current = await this.measureSpan(query, {
      ...options,
      period: 0,
      span: spans.current,
    });
    const previous =
      spans.previous === null
        ? null
        : await this.measureSpan(query, {
            ...options,
            period: 1,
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
        names,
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
}
