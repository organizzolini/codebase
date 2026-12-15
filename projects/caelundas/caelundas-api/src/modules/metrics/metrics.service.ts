import { BadRequestException, Injectable } from "@nestjs/common";

import { EventsService } from "../events/events.service";
import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { TagsService } from "../tags/tags.service";

import { FactsService } from "./modules/facts/facts.service";
import { MeasuresService } from "./modules/measures/measures.service";
import { MeasureRegistryService } from "./modules/measures/modules/registry/measure-registry.service";
import { MetricsRowsService } from "./modules/rows/metrics-rows.service";
import { MetricsTreeService } from "./modules/tree/metrics-tree.service";

import type { MetricsQuery } from "./metrics.types";
import type { MetricsInputEntity } from "./modules/inputs/metrics-input.entities";
import type {
  CatalogMetric,
  MetricCatalog,
} from "./modules/measures/measures.types";
import type { MetricsResultEntity } from "./modules/results/metrics-result.entities";
import type {
  MetricsMeasurer,
  MetricsRows,
  MetricsSpan,
  MetricsSpans,
} from "./modules/rows/metrics-rows.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Measures the events that meet a filter, whose date rule names the days, over
 * the whole set and over the tree of groups a grouping makes of them.
 */
@Injectable()
export class MetricsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly factsService: FactsService,
    private readonly filterableService: FilterableService,
    private readonly filteringService: FilteringService,
    private readonly groupableService: GroupableService,
    private readonly groupingService: GroupingService,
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
            label: null,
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
    }>,
  ): Promise<{ rows: MetricsRows; total: (null | number)[] }> {
    const { catalog, metrics, names, slot, span } = options;
    const measured = await this.measureFacts(query, options);

    if (measured !== null) {
      return measured;
    }

    const events = await this.eventsService.findEvents(
      { dates: span.dates },
      this.filteringService.moveDateRange(query.filter, span.dates),
      { grouping: query.grouping, index: query.index },
    );
    const measure: MetricsMeasurer = (group) =>
      metrics.map((metric) =>
        this.registry.evaluate(metric.expression, catalog, (each) =>
          this.registry.aggregate(each, group, {
            index: query.index,
            span: { end: span.end, start: span.start },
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
  public async findMetrics(
    query: MetricsQuery,
  ): Promise<GraphQLData<MetricsResultEntity>> {
    const catalog = await this.measuresService.getCatalog();
    const metrics = this.measuresService.resolveMetrics(catalog, query.metrics);
    const { spans, timezone } = await this.resolveSpans(query);
    const names = this.tagsService.nameTags(query.index);
    const options = { catalog, metrics, names };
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
        names,
        rows: current.rows.levels.map((rows, level) => [
          ...rows,
          ...(previous?.rows.levels[level] ?? []),
        ]),
        uncapped: query.uncapped === true,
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
  public async toQuery(
    input: GraphQLData<MetricsInputEntity>,
  ): Promise<MetricsQuery> {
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
      tagRoot: input.tagRoot ?? null,
    };
  }
}
