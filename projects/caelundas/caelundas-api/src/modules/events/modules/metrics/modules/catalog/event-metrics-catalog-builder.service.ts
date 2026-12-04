import { Inject, Injectable } from "@nestjs/common";

import {
  DERIVED_EVENT_COLUMNS,
  MEASURE_REGISTRY,
} from "../measures/event-metrics-measures.constants";
import { EventMetricsMeasuresService } from "../measures/event-metrics-measures.service";

import {
  EXPRESSION_OPERATORS,
  SLUG_PATTERN,
} from "./event-metrics-catalog.constants";

import type {
  CatalogMeasure,
  CatalogMetric,
  ExpressionContext,
  ExpressionNode,
  ExpressionOperator,
  ExpressionRow,
  MeasureRow,
  MetricCatalog,
  MetricCatalogRows,
} from "./event-metrics-catalog.types";

/**
 * Builds the metric catalog from the table rows and the code registry, throwing on anything that could make wrong or unsafe SQL.
 */
@Injectable()
export class EventMetricsCatalogBuilderService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(EventMetricsMeasuresService)
    private readonly measuresService: EventMetricsMeasuresService,
  ) {}

  // 🔏 Private Methods

  /**
   * One measure of the catalog: its row and the registry's entry for its slug,
   * which must give the unit the row does.
   */
  private buildMeasure(row: MeasureRow): CatalogMeasure {
    this.checkSlug("measure", row.slug);

    const spec = Object.hasOwn(MEASURE_REGISTRY, row.slug)
      ? MEASURE_REGISTRY[row.slug]
      : undefined;

    if (spec === undefined) {
      throw new Error(`The measure ${row.slug} has no registry entry`);
    }

    if (spec.unit !== row.unit) {
      throw new Error(
        `The measure ${row.slug} is ${row.unit}, but the registry says ${spec.unit}`,
      );
    }

    return {
      aggregate: spec.aggregate,
      argument: spec.argument ?? null,
      conditionColumn: spec.condition ?? null,
      factsColumn: spec.column,
      grains: spec.grains,
      icon: row.icon,
      id: row.id,
      name: row.name,
      note: row.note,
      slug: row.slug,
      unit: row.unit,
    };
  }

  /**
   * Every metric of the rows, each with the tree its `expression_id` roots,
   * its derived parts not yet set.
   */
  private buildMetrics(
    rows: MetricCatalogRows,
    context: ExpressionContext,
  ): Map<string, CatalogMetric> {
    const nodes = new Map(rows.expressions.map((row) => [row.id, row]));
    const metrics = new Map<string, CatalogMetric>();

    for (const row of rows.metrics) {
      this.checkSlug("metric", row.slug);

      const root = nodes.get(row.expression_id ?? "");

      if (root === undefined) {
        throw new Error(`The metric ${row.slug} has no expression`);
      }

      metrics.set(row.slug, {
        additive: false,
        expression: this.buildNode(root, context),
        icon: row.icon,
        id: row.id,
        name: row.name,
        note: row.note,
        slug: row.slug,
        unit: row.unit,
        zeroIfEmpty: false,
      });
    }

    return metrics;
  }

  /**
   * One node of a tree and everything beneath it.
   */
  private buildNode(
    row: ExpressionRow,
    context: ExpressionContext,
  ): ExpressionNode {
    if (row.kind === "measure") {
      return {
        kind: "measure",
        slug: this.lookup(context.measures, row.measure_id),
      };
    }

    if (row.kind === "metric") {
      return {
        kind: "metric",
        slug: this.lookup(context.metrics, row.metric_id),
      };
    }

    if (row.kind === "operator") {
      return this.buildOperator(row, context);
    }

    throw new Error(`The expression node ${row.id} is not well formed`);
  }

  /**
   * An operator node and its operands, checked to be as many as it takes.
   */
  private buildOperator(
    row: ExpressionRow,
    context: ExpressionContext,
  ): ExpressionNode {
    if (!this.isOperator(row.operator)) {
      throw new Error(`The expression node ${row.id} names no known operator`);
    }

    const operands = (context.children.get(row.id) ?? []).map((child) =>
      this.buildNode(child, context),
    );

    if (operands.length !== EXPRESSION_OPERATORS[row.operator]) {
      throw new Error(
        `The operator ${row.operator} takes ${String(EXPRESSION_OPERATORS[row.operator])} operands, not ${String(operands.length)}`,
      );
    }

    return { kind: "operator", operands, operator: row.operator };
  }

  /**
   * Throws when a metric reads a metric or a measure the catalog lacks, or reads
   * itself through the metrics it reads.
   */
  private checkReferences(catalog: MetricCatalog): void {
    for (const metric of catalog.metrics.values()) {
      this.visit(metric, catalog, [metric.slug]);
    }
  }

  /**
   * Throws when a registry entry names a column an event row lacks, so drift fails at load.
   */
  private checkRegistry(eventColumns: ReadonlySet<string>): void {
    for (const [slug, spec] of Object.entries(MEASURE_REGISTRY)) {
      for (const column of [spec.column, spec.condition]) {
        if (
          column !== undefined &&
          column !== null &&
          !eventColumns.has(column) &&
          !DERIVED_EVENT_COLUMNS.has(column)
        ) {
          throw new Error(
            `The measure ${slug} names ${column}, which is no column of an event row`,
          );
        }
      }
    }
  }

  /**
   * Throws for a slug that is not lowercase words joined by hyphens.
   */
  private checkSlug(kind: string, slug: string): void {
    if (!SLUG_PATTERN.test(slug)) {
      throw new Error(
        `The ${kind} slug ${slug} is not lowercase words and hyphens`,
      );
    }
  }

  /**
   * Sets each metric's derived `additive` and `zeroIfEmpty`; only a catalog with no cycle may.
   */
  private deriveMetrics(catalog: MetricCatalog): void {
    for (const metric of catalog.metrics.values()) {
      metric.additive = this.measuresService.deriveAdditive(
        metric.expression,
        catalog,
      );
      metric.zeroIfEmpty =
        this.measuresService.deriveEmptyValue(metric.expression, catalog) === 0;
    }
  }

  /**
   * Each node's children in operand order.
   */
  private groupChildren(
    expressions: readonly ExpressionRow[],
  ): ReadonlyMap<string, readonly ExpressionRow[]> {
    const children = new Map<string, ExpressionRow[]>();

    for (const row of expressions) {
      if (row.parent_id !== null) {
        children.set(row.parent_id, [
          ...(children.get(row.parent_id) ?? []),
          row,
        ]);
      }
    }

    for (const siblings of children.values()) {
      siblings.sort((left, right) => left.position - right.position);
    }

    return children;
  }

  /**
   * Whether the text is one of the operators.
   */
  private isOperator(operator: null | string): operator is ExpressionOperator {
    return operator !== null && operator in EXPRESSION_OPERATORS;
  }

  /**
   * The slug an id stands for, or a throw when no row has the id.
   */
  private lookup(
    slugs: ReadonlyMap<string, string>,
    id: null | string,
  ): string {
    const slug = id === null ? undefined : slugs.get(id);

    if (slug === undefined) {
      throw new Error(`An expression node reads the missing row ${String(id)}`);
    }

    return slug;
  }

  /**
   * Walks a metric's tree, following the metrics it reads, and throws on a
   * cycle.
   */
  private visit(
    metric: CatalogMetric,
    catalog: MetricCatalog,
    path: readonly string[],
  ): void {
    const pending: ExpressionNode[] = [metric.expression];

    for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
      if (node.kind === "operator") {
        pending.push(...node.operands);
      } else if (node.kind === "metric") {
        if (path.includes(node.slug)) {
          throw new Error(`The metric ${node.slug} reads itself`);
        }

        const next = catalog.metrics.get(node.slug);

        if (next !== undefined) {
          this.visit(next, catalog, [...path, node.slug]);
        }
      }
    }
  }

  // 🌎 Public Methods

  // Throws on anything that could make wrong or unsafe SQL: a measure with no
  // registry entry or another unit, a registry column the view lacks, a
  // malformed tree, or a metric that reads itself.
  /**
   * Builds the catalog from the table rows and the code registry.
   */
  public buildCatalog(rows: MetricCatalogRows): MetricCatalog {
    this.checkRegistry(rows.eventColumns);

    const measures = new Map(
      rows.measures.map((row) => [row.slug, this.buildMeasure(row)]),
    );
    const metrics = this.buildMetrics(rows, {
      children: this.groupChildren(rows.expressions),
      measures: new Map(rows.measures.map((row) => [row.id, row.slug])),
      metrics: new Map(rows.metrics.map((row) => [row.id, row.slug])),
    });
    const catalog: MetricCatalog = { measures, metrics };

    this.checkReferences(catalog);
    this.deriveMetrics(catalog);

    return catalog;
  }
}
