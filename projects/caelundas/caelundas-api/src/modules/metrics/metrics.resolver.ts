import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { FilteringService } from "../filtering/filtering.service";
import { FilterableService } from "../filtering/modules/filterable/filterable.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { TagsService } from "../tags/tags.service";

import { MetricsService } from "./metrics.service";
import { MetricsInputEntity } from "./modules/inputs/metrics-input.entities";
import { MeasuresService } from "./modules/measures/measures.service";
import { MetricCatalogEntity } from "./modules/measures/modules/catalog/metric-catalog.entities";
import { MetricsResultEntity } from "./modules/results/metrics-result.entities";

import type { MetricsQuery } from "./metrics.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the `metrics` query: numbers computed over the groups of the events
 * a calendar shows.
 */
@Resolver()
export class MetricsResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly filterableService: FilterableService,
    private readonly filteringService: FilteringService,
    private readonly groupableService: GroupableService,
    private readonly groupingService: GroupingService,
    private readonly measuresService: MeasuresService,
    private readonly metricsService: MetricsService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔏 Private Methods

  /**
   * What the service measures: the filter and grouping cleaned of what the menus leave out.
   */
  private async toQuery(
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

  // 🔎 Queries

  /**
   * The measures and the metrics a metrics query may name.
   */
  @Query(() => MetricCatalogEntity, {
    description:
      "The metrics a metrics query may name by slug, with each one's name, icon, note, unit and whether its groups add up to their parent, and the measures they are built from. Read from the metrics and measures tables.",
    name: "metricCatalog",
  })
  public async metricCatalog(): Promise<GraphQLData<MetricCatalogEntity>> {
    return this.measuresService.describe();
  }

  /**
   * The metrics over the whole set and each group.
   */
  @Query(() => MetricsResultEntity, {
    description:
      "Metrics, named by slug, computed over the events that meet a filter, whose date rule names the days, as a whole and for each group of the grouping, nested a level each: every group measures its own distinct events, and an event in two groups of a level counts in both. Durations are in minutes, a start is epoch milliseconds, and a percent runs from 0 to 100. At most 500 subgroups a group are returned.",
    name: "metrics",
  })
  public async metrics(
    @Arguments("input", { type: () => MetricsInputEntity })
    input: GraphQLData<MetricsInputEntity>,
  ): Promise<GraphQLData<MetricsResultEntity>> {
    return this.metricsService.findMetrics(await this.toQuery(input));
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
