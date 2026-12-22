import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";

import {
  EMPTY_VALUES,
  METRIC_ALIASES,
  METRIC_ORDER,
  OPERATOR_SQL,
  OPERATORS,
} from "./measures.constants";
import { CatalogBuilderService } from "./modules/catalog-builder/catalog-builder.service";

import type {
  CatalogMeasure,
  CatalogMetric,
  EmptyValue,
  ExpressionNode,
  MetricCatalog,
  MetricCatalogRows,
} from "./measures.types";
import type { MeasureEntity } from "./modules/catalog-builder/measure.entities";
import type { MetricCatalogEntity } from "./modules/catalog-builder/metric-catalog.entities";
import type { MetricEntity } from "./modules/catalog-builder/metric.entities";
import type { GraphQLData } from "@codebase/interface";
import type { Repository, TreeRepository } from "typeorm";

/**
 * Owns what can be counted and its unit: loads the catalog tables and evaluates
 * metric expressions over measured values.
 */
@Injectable()
export class MeasuresService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Measure)
    private readonly measureRepository: Repository<Measure>,
    @InjectRepository(Metric)
    private readonly metricRepository: Repository<Metric>,
    @InjectRepository(MetricExpression)
    private readonly metricExpressionRepository: TreeRepository<MetricExpression>,
    private readonly catalogBuilderService: CatalogBuilderService,
  ) {}

  // 🔐 Private Fields

  private loading: null | Promise<MetricCatalog> = null;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sets each metric's derived `additive` and `zeroIfEmpty` flags on a validated catalog. */
  private deriveMetrics(catalog: MetricCatalog): void {
    for (const metric of catalog.metrics.values()) {
      metric.additive = this.deriveAdditive(metric.expression, catalog);
      metric.zeroIfEmpty =
        this.deriveEmptyValue(metric.expression, catalog) === 0;
    }
  }

  /** Reads the measures, metrics and expression trees, and builds the catalog. */
  private async load(): Promise<MetricCatalog> {
    const [measures, metrics, trees] = await Promise.all([
      this.measureRepository.find({ order: { slug: "ASC" } }),
      this.metricRepository.find({ order: { slug: "ASC" } }),
      this.metricExpressionRepository.findTrees(),
    ]);

    return this.buildCatalog({
      expressions: this.catalogBuilderService.flattenExpressionTrees(trees),
      measures,
      metrics,
    });
  }

  /** A measure as the GraphQL query answers it. */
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

  /** Builds the catalog from table rows and populates derived metric flags. */
  public buildCatalog(rows: MetricCatalogRows): MetricCatalog {
    const catalog = this.catalogBuilderService.buildCatalog(rows);

    this.deriveMetrics(catalog);

    return catalog;
  }

  /** The measures the metrics read, directly or through other metrics, by slug. */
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

  /** {@link evaluate} in SQL, each measure read as the SQL `read` gives. */
  public compileExpression(
    node: ExpressionNode,
    catalog: MetricCatalog,
    read: (measure: CatalogMeasure) => string,
  ): string {
    const none = "cast(null as double precision)";

    if (node.kind === "measure") {
      const measure = catalog.measures.get(node.slug);

      return measure === undefined ? none : read(measure);
    }

    if (node.kind === "metric") {
      const metric = catalog.metrics.get(node.slug);

      return metric === undefined
        ? none
        : this.compileExpression(metric.expression, catalog, read);
    }

    const [left = none, right = none] = node.operands.map((operand) =>
      this.compileExpression(operand, catalog, read),
    );

    return OPERATOR_SQL[node.operator](left, right);
  }

  /** Whether a group's value is the sum of its subgroups'. */
  public deriveAdditive(
    expression: ExpressionNode,
    catalog: MetricCatalog,
  ): boolean {
    let node = expression;

    while (node.kind === "metric") {
      const next = catalog.metrics.get(node.slug);

      if (next === undefined) {
        return false;
      }

      node = next.expression;
    }

    return (
      node.kind === "measure" &&
      catalog.measures.get(node.slug)?.aggregate === "sum"
    );
  }

  /** What the expression reads over no events, as its operators work it out. */
  public deriveEmptyValue(
    node: ExpressionNode,
    catalog: MetricCatalog,
  ): EmptyValue {
    return this.evaluate(
      node,
      catalog,
      (measure) => EMPTY_VALUES[measure.aggregate],
    );
  }

  /** The catalog as the GraphQL query answers it. */
  public async describe(): Promise<GraphQLData<MetricCatalogEntity>> {
    return this.describeCatalog(await this.getCatalog());
  }

  /** The catalog as the GraphQL query answers it, with metrics in picker order. */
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

  /** The value of an expression, each measure read as `read` says; a zero divisor reads none. */
  public evaluate(
    node: ExpressionNode,
    catalog: MetricCatalog,
    read: (measure: CatalogMeasure) => EmptyValue,
  ): EmptyValue {
    if (node.kind === "measure") {
      const measure = catalog.measures.get(node.slug);

      return measure === undefined ? null : read(measure);
    }

    if (node.kind === "metric") {
      const metric = catalog.metrics.get(node.slug);

      return metric === undefined
        ? null
        : this.evaluate(metric.expression, catalog, read);
    }

    const [left = null, right = null] = node.operands.map((operand) =>
      this.evaluate(operand, catalog, read),
    );

    return OPERATORS[node.operator](left, right);
  }

  /** The catalog, loaded on first use and kept; a failed load retries next call. */
  public async getCatalog(): Promise<MetricCatalog> {
    this.loading ??= this.load().catch((error: unknown) => {
      this.loading = null;

      throw error;
    });

    return this.loading;
  }

  /** The metrics in the picker's order, then any other by slug. */
  public orderMetrics(catalog: MetricCatalog): CatalogMetric[] {
    const listed = METRIC_ORDER.flatMap(
      (slug) => catalog.metrics.get(slug) ?? [],
    );
    const others = [...catalog.metrics.values()]
      .filter(({ slug }) => !METRIC_ORDER.includes(slug))
      .toSorted((left, right) => left.slug.localeCompare(right.slug));

    return [...listed, ...others];
  }

  /** Forgets the catalog, so the next call reads the tables again. */
  public reload(): void {
    this.loading = null;
  }

  /** The metrics the slugs name, each once, in order; an unknown slug is a bad request. */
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
