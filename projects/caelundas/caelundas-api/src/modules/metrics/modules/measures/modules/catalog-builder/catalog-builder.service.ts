import { Injectable } from "@nestjs/common";

import { EXPRESSION_OPERATORS, SLUG_PATTERN } from "../../measures.constants";
import { MEASURE_REGISTRY } from "../measure-registry/measure-registry.constants";
import { MeasureRegistryService } from "../measure-registry/measure-registry.service";

import { MetricUnit } from "./catalog-builder.entities";

import type {
  CatalogMeasure,
  CatalogMetric,
  ExpressionContext,
  ExpressionNode,
  ExpressionOperator,
  MetricCatalog,
  MetricCatalogRows,
  StoredMeasure,
} from "../../measures.types";
import type { Measure, MetricExpression } from "@codebase/caelundas-db";

/**
 * Builds the metric catalog from the table rows and the code registry.
 */
@Injectable()
export class CatalogBuilderService {
  // 🏗 Dependency Injection

  constructor(private readonly registry: MeasureRegistryService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * One measure of the catalog: its row and the registry's entry for its slug,
   * which must give the unit the row does.
   */
  private buildMeasure(row: Measure): CatalogMeasure {
    this.checkSlug("measure", row.slug);

    const unit = this.toUnit(row.unit);

    const spec = Object.hasOwn(MEASURE_REGISTRY, row.slug)
      ? MEASURE_REGISTRY[row.slug]
      : undefined;

    if (spec === undefined) {
      throw new Error(`The measure ${row.slug} has no registry entry`);
    }

    if (spec.unit !== unit) {
      throw new Error(
        `The measure ${row.slug} is ${unit}, but the registry says ${spec.unit}`,
      );
    }

    return {
      aggregate: spec.aggregate,
      argument: spec.argument ?? null,
      icon: row.icon,
      id: row.id,
      name: row.name,
      note: row.note,
      progressiveOnly: spec.progressiveOnly ?? false,
      read: spec.read ?? null,
      slug: row.slug,
      stored: this.toStored(row),
      unit,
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

      const root = nodes.get(row.expressionId ?? "");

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
        unit: this.toUnit(row.unit),
        zeroIfEmpty: false,
      });
    }

    return metrics;
  }

  /**
   * One node of a tree and everything beneath it.
   */
  private buildNode(
    row: MetricExpression,
    context: ExpressionContext,
  ): ExpressionNode {
    if (row.kind === "measure") {
      return {
        kind: "measure",
        slug: this.lookup(context.measures, row.measureId),
      };
    }

    if (row.kind === "metric") {
      return {
        kind: "metric",
        slug: this.lookup(context.metrics, row.metricId),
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
    row: MetricExpression,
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
      metric.additive = this.registry.deriveAdditive(
        metric.expression,
        catalog,
      );
      metric.zeroIfEmpty =
        this.registry.deriveEmptyValue(metric.expression, catalog) === 0;
    }
  }

  /**
   * Each node's children in operand order.
   */
  private groupChildren(
    expressions: readonly MetricExpression[],
  ): ReadonlyMap<string, readonly MetricExpression[]> {
    const children = new Map<string, MetricExpression[]>();

    for (const row of expressions) {
      if (row.parentId !== null && row.parentId !== undefined) {
        children.set(row.parentId, [
          ...(children.get(row.parentId) ?? []),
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
  private isOperator(
    operator: null | string | undefined,
  ): operator is ExpressionOperator {
    return (
      operator !== null &&
      operator !== undefined &&
      operator in EXPRESSION_OPERATORS
    );
  }

  /**
   * The slug an id stands for, or a throw when no row has the id.
   */
  private lookup(
    slugs: ReadonlyMap<string, string>,
    id: null | string | undefined,
  ): string {
    const slug = id === null || id === undefined ? undefined : slugs.get(id);

    if (slug === undefined) {
      throw new Error(`An expression node reads the missing row ${String(id)}`);
    }

    return slug;
  }

  /**
   * The SQL a stored measure's row carries, or none when the row has no aggregate.
   */
  private toStored(row: Measure): null | StoredMeasure {
    const { aggregate, expression, predicate } = row;

    if (
      (aggregate !== "max" && aggregate !== "min" && aggregate !== "sum") ||
      expression === null ||
      expression === undefined
    ) {
      return null;
    }

    return { aggregate, expression, predicate: predicate ?? null };
  }

  /**
   * The unit a table row names, or a throw for any other text.
   */
  private toUnit(text: string): MetricUnit {
    const unit = Object.values(MetricUnit).find((known) => known === text);

    if (unit === undefined) {
      throw new Error(`The unit ${text} is not one of the metric units`);
    }

    return unit;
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

  // Throws on anything that could make a wrong value: a measure with no
  // registry entry or another unit, a malformed tree, or a metric that reads itself.
  /**
   * Builds the catalog from the table rows and the code registry.
   */
  public buildCatalog(rows: MetricCatalogRows): MetricCatalog {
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

  /**
   * The nodes of the expression trees `findTrees` returns, each with its parent's
   * id, in no particular order.
   */
  public flattenExpressionTrees(
    trees: readonly MetricExpression[],
  ): MetricExpression[] {
    const rows: MetricExpression[] = [];
    const pending = [...trees];

    for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
      rows.push(node);
      pending.push(...(node.children ?? []));
    }

    return rows;
  }
}
