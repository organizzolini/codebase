import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";

import {
  buildCatalog,
  describeCatalog,
  flattenExpressionTrees,
} from "./measures.utilities";

import type { MetricCatalog } from "./measures.types";
import type { MetricCatalogEntity } from "./modules/catalog/metric-catalog.entities";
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

    return buildCatalog({
      expressions: flattenExpressionTrees(trees),
      measures,
      metrics,
    });
  }

  // 🌎 Public Methods

  /**
   * The catalog as the GraphQL query answers it.
   */
  public async describe(): Promise<MetricCatalogEntity> {
    return describeCatalog(await this.getCatalog());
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
   * Forgets the catalog, so the next call reads the tables again.
   */
  public reload(): void {
    this.loading = null;
  }
}
