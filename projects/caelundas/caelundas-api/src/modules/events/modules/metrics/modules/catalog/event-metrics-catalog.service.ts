import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";

import { MetricExpression } from "@codebase/caelundas-db";

import { EventsService } from "../../../../events.service";
import {
  EVENT_ROW_COLUMNS,
  METRIC_ORDER,
} from "../measures/event-metrics-measures.constants";
import { EventMetricsMeasuresService } from "../measures/event-metrics-measures.service";

import { EventMetricUnit } from "./event-metric-unit.entities";
import { EventMetricsCatalogBuilderService } from "./event-metrics-catalog-builder.service";
import {
  measureRowSchema,
  MEASURES_SQL,
  METRIC_ALIASES,
  metricRowDataSchema,
  METRICS_SQL,
} from "./event-metrics-catalog.constants";

import type { EventMeasureEntity } from "./event-measure.entities";
import type { EventMetricEntity } from "./event-metric.entities";
import type { EventMetricCatalogEntity } from "./event-metrics-catalog.entities";
import type {
  CatalogMeasure,
  CatalogMetric,
  ExpressionRow,
  MetricCatalog,
} from "./event-metrics-catalog.types";
import type { EntityManager } from "typeorm";

/**
 * Loads the measures, the metrics and their expression trees from the
 * database, validated against the columns an event row has, and
 * keeps them in memory: they are reference data a migration seeds, so they
 * are read once, and again on `reload`.
 */
@Injectable()
export class EventMetricsCatalogService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(EventsService) private readonly eventsService: EventsService,
    @InjectEntityManager() private readonly manager: EntityManager,
    @Inject(EventMetricsCatalogBuilderService)
    private readonly builderService: EventMetricsCatalogBuilderService,
    @Inject(EventMetricsMeasuresService)
    private readonly measuresService: EventMetricsMeasuresService,
  ) {}

  // 🔐 Private Fields

  private loading: null | Promise<MetricCatalog> = null;

  // 🔏 Private Methods

  /**
   * Reads the measures, metrics and expression trees, and builds the catalog.
   */
  private async load(): Promise<MetricCatalog> {
    const [measures, metrics, expressions] = await Promise.all([
      this.eventsService.select(MEASURES_SQL, [], measureRowSchema),
      this.eventsService.select(METRICS_SQL, [], metricRowDataSchema),
      this.manager.getTreeRepository(MetricExpression).findTrees(),
    ]);

    return this.builderService.buildCatalog({
      eventColumns: EVENT_ROW_COLUMNS,
      expressions: this.flattenExpressionTrees(expressions),
      measures,
      metrics,
    });
  }

  /**
   * A measure as the GraphQL query answers it.
   */
  private toMeasureEntity(measure: CatalogMeasure): EventMeasureEntity {
    return {
      icon: measure.icon,
      name: measure.name,
      note: measure.note,
      slug: measure.slug,
      unit: this.toUnit(measure.unit),
    };
  }

  /**
   * The GraphQL unit a unit is called.
   */
  private toUnit(unit: CatalogMeasure["unit"]): EventMetricUnit {
    return {
      count: EventMetricUnit.COUNT,
      duration: EventMetricUnit.DURATION,
      instant: EventMetricUnit.INSTANT,
      none: EventMetricUnit.NONE,
    }[unit];
  }

  // 🌎 Public Methods

  /**
   * The catalog as the GraphQL query answers it.
   */
  public async describe(): Promise<EventMetricCatalogEntity> {
    return this.describeCatalog(await this.getCatalog());
  }

  /**
   * The catalog as the GraphQL query answers it: every measure by slug, every
   * metric in the picker's order with the measures it reads.
   */
  public describeCatalog(catalog: MetricCatalog): EventMetricCatalogEntity {
    const metrics: EventMetricEntity[] = [];

    for (const metric of this.orderMetrics(catalog)) {
      metrics.push({
        additive: metric.additive,
        icon: metric.icon,
        measures: this.measuresService
          .collectMeasures([metric], catalog)
          .map(({ slug }) => slug),
        name: metric.name,
        note: metric.note,
        slug: metric.slug,
        unit: this.toUnit(metric.unit),
      });
    }

    return {
      measures: [...catalog.measures.values()].map((measure) =>
        this.toMeasureEntity(measure),
      ),
      metrics,
    };
  }

  /**
   * The nodes of the expression trees `findTrees` returns, each with its parent's
   * id, in no particular order.
   */
  public flattenExpressionTrees(
    trees: readonly MetricExpression[],
  ): ExpressionRow[] {
    const rows: ExpressionRow[] = [];
    const pending = [...trees];

    for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
      rows.push({
        id: node.id,
        kind: node.kind,
        measure_id: node.measureId ?? null,
        metric_id: node.metricId ?? null,
        operator: node.operator ?? null,
        parent_id: node.parentId ?? null,
        position: node.position,
      });
      pending.push(...(node.children ?? []));
    }

    return rows;
  }

  /**
   * The catalog, loaded on first use and kept; a load that failed is tried
   * again on the next call.
   */
  public async getCatalog(): Promise<MetricCatalog> {
    this.loading ??= this.load().catch((error: unknown) => {
      this.loading = null;

      throw error;
    });

    return this.loading;
  }

  /**
   * The metrics in the picker's order: those `METRIC_ORDER` lists as it does,
   * then any other by slug.
   */
  public orderMetrics(catalog: MetricCatalog): CatalogMetric[] {
    const listed = METRIC_ORDER.flatMap(
      (slug) => catalog.metrics.get(slug) ?? [],
    );
    const others = [...catalog.metrics.values()]
      .filter(({ slug }) => !METRIC_ORDER.includes(slug))
      .toSorted((left, right) => left.slug.localeCompare(right.slug));

    return [...listed, ...others];
  }

  /**
   * Forgets the catalog, so the next call reads the tables again.
   */
  public reload(): void {
    this.loading = null;
  }

  /**
   * The metrics the slugs name, each once, in order; an unknown slug is a bad request.
   */
  public resolveMetrics(
    catalog: MetricCatalog,
    slugs: readonly string[],
  ): CatalogMetric[] {
    const metrics: CatalogMetric[] = [];

    for (const slug of new Set(
      slugs.map((name) => METRIC_ALIASES[name] ?? name),
    )) {
      const metric = catalog.metrics.get(slug);

      if (metric === undefined) {
        throw new BadRequestException(
          `Unknown metric "${slug}"; the metrics are ${this.orderMetrics(
            catalog,
          )
            .map((known) => known.slug)
            .join(", ")}.`,
        );
      }

      metrics.push(metric);
    }

    return metrics;
  }
}
