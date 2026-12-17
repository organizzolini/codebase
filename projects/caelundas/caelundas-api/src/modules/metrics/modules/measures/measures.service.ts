import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";

import { METRIC_ALIASES } from "./measures.constants";
import { CatalogBuilderService } from "./modules/catalog-builder/catalog-builder.service";
import { METRIC_ORDER } from "./modules/measure-registry/measure-registry.constants";

import type {
  CatalogMeasure,
  CatalogMetric,
  ExpressionNode,
  MetricCatalog,
} from "./measures.types";
import type { MeasureEntity } from "./modules/catalog-builder/measure.entities";
import type { MetricCatalogEntity } from "./modules/catalog-builder/metric-catalog.entities";
import type { MetricEntity } from "./modules/catalog-builder/metric.entities";
import type { GraphQLData } from "@codebase/interface";
import type { Repository, TreeRepository } from "typeorm";

/**
 * Owns what can be counted and its unit: loads the measures, the metrics and
 * their expression trees through their repositories, checked against the
 * registry, and keeps them in memory: they are reference data a migration
 * seeds, so they are read once, and again on `reload`.
 */
@Injectable()
export class MeasuresService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Measure)
    private readonly measures: Repository<Measure>,
    @InjectRepository(Metric)
    private readonly metrics: Repository<Metric>,
    @InjectRepository(MetricExpression)
    private readonly expressions: TreeRepository<MetricExpression>,
    private readonly builder: CatalogBuilderService,
  ) {}

  // 🔐 Private Fields

  private loading: null | Promise<MetricCatalog> = null;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Reads the measures, metrics and expression trees, and builds the catalog.
   */
  private async load(): Promise<MetricCatalog> {
    const [measures, metrics, trees] = await Promise.all([
      this.measures.find({ order: { slug: "ASC" } }),
      this.metrics.find({ order: { slug: "ASC" } }),
      this.expressions.findTrees(),
    ]);

    return this.builder.buildCatalog({
      expressions: this.builder.flattenExpressionTrees(trees),
      measures,
      metrics,
    });
  }

  /**
   * A measure as the GraphQL query answers it.
   */
  private toMeasureEntity(measure: CatalogMeasure): GraphQLData<MeasureEntity> {
    return {
      icon: measure.icon,
      name: measure.name,
      note: measure.note,
      slug: measure.slug,
      unit: measure.unit,
    };
  }

  // 🌎 Public Methods

  /**
   * The measures the metrics read, directly or through other metrics, by slug.
   */
  public collectMeasures(
    metrics: readonly CatalogMetric[],
    catalog: MetricCatalog,
  ): CatalogMeasure[] {
    const slugs = new Set<string>();
    const seen = new Set<string>();
    const pending: ExpressionNode[] = metrics.map(
      (metric) => metric.expression,
    );

    for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
      if (node.kind === "measure") {
        slugs.add(node.slug);
      } else if (node.kind === "operator") {
        pending.push(...node.operands);
      } else if (!seen.has(node.slug)) {
        seen.add(node.slug);

        const metric = catalog.metrics.get(node.slug);

        if (metric !== undefined) {
          pending.push(metric.expression);
        }
      }
    }

    return [...slugs]
      .toSorted()
      .flatMap((slug) => catalog.measures.get(slug) ?? []);
  }

  /**
   * The catalog as the GraphQL query answers it.
   */
  public async describe(): Promise<GraphQLData<MetricCatalogEntity>> {
    return this.describeCatalog(await this.getCatalog());
  }

  /**
   * The catalog as the GraphQL query answers it: every measure by slug, every
   * metric in the picker's order with the measures it reads.
   */
  public describeCatalog(
    catalog: MetricCatalog,
  ): GraphQLData<MetricCatalogEntity> {
    const metrics: GraphQLData<MetricEntity>[] = [];

    for (const metric of this.orderMetrics(catalog)) {
      metrics.push({
        additive: metric.additive,
        icon: metric.icon,
        measures: this.collectMeasures([metric], catalog).map(
          ({ slug }) => slug,
        ),
        name: metric.name,
        note: metric.note,
        slug: metric.slug,
        unit: metric.unit,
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
