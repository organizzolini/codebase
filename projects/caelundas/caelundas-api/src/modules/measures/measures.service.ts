import { Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";

import { MetricExpression } from "@codebase/caelundas-db";

import {
  measureRowSchema,
  MEASURES_SQL,
  metricRowDataSchema,
  METRICS_SQL,
} from "./measures.constants";
import {
  buildCatalog,
  describeCatalog,
  flattenExpressionTrees,
} from "./measures.utilities";
import { EVENT_ROW_COLUMNS } from "./modules/registry/event-metrics-measures.constants";

import type { MetricCatalog } from "./measures.types";
import type { EventMetricCatalogEntity } from "./modules/catalog/event-metrics-catalog.entities";
import type { EntityManager } from "typeorm";
import type { z } from "zod";

/**
 * Owns what can be counted and its unit: loads the measures, the metrics and their expression trees from the
 * database, validated against the columns an event row has, and
 * keeps them in memory: they are reference data a migration seeds, so they
 * are read once, and again on `reload`.
 */
@Injectable()
export class MeasuresService {
  // 🏗 Dependency Injection

  constructor(@InjectEntityManager() private readonly manager: EntityManager) {}

  // 🔐 Private Fields

  private loading: null | Promise<MetricCatalog> = null;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Reads the measures, metrics and expression trees, and builds the catalog.
   */
  private async load(): Promise<MetricCatalog> {
    const [measures, metrics, expressions] = await Promise.all([
      this.select(MEASURES_SQL, measureRowSchema),
      this.select(METRICS_SQL, metricRowDataSchema),
      this.manager.getTreeRepository(MetricExpression).findTrees(),
    ]);

    return buildCatalog({
      eventColumns: EVENT_ROW_COLUMNS,
      expressions: flattenExpressionTrees(expressions),
      measures,
      metrics,
    });
  }

  /**
   * Runs one statement and parses each row with `schema`, failing on
   * unexpected shapes.
   */
  private async select<Row>(
    sql: string,
    schema: z.ZodType<Row>,
  ): Promise<Row[]> {
    const rows = await this.manager.query<unknown[]>(sql);

    return rows.map((row) => schema.parse(row));
  }

  // 🌎 Public Methods

  /**
   * The catalog as the GraphQL query answers it.
   */
  public async describe(): Promise<EventMetricCatalogEntity> {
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
