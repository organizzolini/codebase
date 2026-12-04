import { Injectable } from "@nestjs/common";

import {
  RENDER_DATE_TYPE,
  RENDER_NUMBER_TYPE,
  RENDER_NUMBER_VALUE,
  renderOptionsComparisonKindMessage,
  renderOptionsDateValueMessage,
  RenderOptionsError,
  renderOptionsNumberValueMessage,
  renderOptionsUnknownColumnMessage,
} from "../../render-options.constants";
import { RenderOptionsSqlService } from "../render-options-sql/render-options-sql.service";

import type {
  GraphColumn,
  GraphColumnKind,
  GraphFilter,
  GraphOrder,
  GraphPredicate,
  GraphSort,
  GraphView,
} from "../../render-options.types";
import type { DataSource, EntityMetadata } from "typeorm";

/**
 * Resolves the columns an entity exposes and checks the filters and sort keys
 * a graph command names against them.
 */
@Injectable()
export class RenderOptionsColumnsService {
  // 🏗 Dependency Injection

  constructor(private readonly sql: RenderOptionsSqlService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Passes when a `<` or `>` filter fits its column's kind.
   * @throws RenderOptionsError on a text column or a misfit value.
   */
  private assertComparable(column: GraphColumn, filter: GraphFilter): void {
    if (column.kind === "text") {
      throw new RenderOptionsError(
        renderOptionsComparisonKindMessage(filter.expression, column.name),
      );
    }
    if (column.kind === "number" && !RENDER_NUMBER_VALUE.test(filter.value)) {
      throw new RenderOptionsError(
        renderOptionsNumberValueMessage(filter.expression, filter.value),
      );
    }
    if (column.kind === "date" && Number.isNaN(Date.parse(filter.value))) {
      throw new RenderOptionsError(
        renderOptionsDateValueMessage(filter.expression, filter.value),
      );
    }
  }

  /**
   * Passes when the column `expression` names is one of `names`.
   * @throws RenderOptionsError naming the unknown column and the columns there are.
   */
  private assertNamed(
    names: readonly string[],
    flag: "--filter" | "--sort",
    expression: Pick<GraphFilter, "column" | "expression">,
  ): void {
    if (!names.includes(expression.column)) {
      throw new RenderOptionsError(
        renderOptionsUnknownColumnMessage({
          column: expression.column,
          columns: names,
          expression: expression.expression,
          flag,
        }),
      );
    }
  }

  /**
   * The column `expression` names among `columns`.
   * @throws RenderOptionsError naming the unknown column and the columns there are.
   */
  private resolveColumn(
    columns: readonly GraphColumn[],
    flag: "--filter" | "--sort",
    expression: Pick<GraphFilter, "column" | "expression">,
  ): GraphColumn {
    const names: string[] = [];
    for (const column of columns) {
      if (column.name === expression.column) return column;
      names.push(column.name);
    }
    throw new RenderOptionsError(
      renderOptionsUnknownColumnMessage({
        column: expression.column,
        columns: names,
        expression: expression.expression,
        flag,
      }),
    );
  }

  /** The sort key a `--sort` becomes once its column is known. */
  private resolveOrder(
    columns: readonly GraphColumn[],
    sort: GraphSort,
  ): GraphOrder {
    return {
      column: this.resolveColumn(columns, "--sort", sort),
      direction: sort.direction,
    };
  }

  /** The predicate a filter becomes once its column is known and its value fits the column. */
  private resolvePredicate(
    columns: readonly GraphColumn[],
    filter: GraphFilter,
  ): GraphPredicate {
    const column = this.resolveColumn(columns, "--filter", filter);
    if (filter.operator === "<" || filter.operator === ">") {
      this.assertComparable(column, filter);
    }
    return { column, operator: filter.operator, value: filter.value };
  }

  // 🌎 Public Methods

  /**
   * Passes when every `--filter` or `--sort` column is one of `names`, before
   * connecting.
   * @throws RenderOptionsError naming the unknown column and valid ones.
   */
  assertGraphColumnNames(
    names: readonly string[],
    filters: readonly GraphFilter[],
    sorts: readonly GraphSort[],
  ): void {
    for (const filter of filters) this.assertNamed(names, "--filter", filter);
    for (const sort of sorts) this.assertNamed(names, "--sort", sort);
  }

  /** The kind of a column, from its SQL type as the driver normalizes it. */
  graphColumnKind(sqlType: string): GraphColumnKind {
    const type = sqlType.toLowerCase();
    if (RENDER_NUMBER_TYPE.test(type)) return "number";
    if (RENDER_DATE_TYPE.test(type)) return "date";
    return "text";
  }

  /** The columns of `metadata`, each with the kind its SQL type gives it. */
  graphColumns(
    dataSource: DataSource,
    metadata: EntityMetadata,
  ): GraphColumn[] {
    const columns: GraphColumn[] = [];
    for (const column of metadata.columns) {
      columns.push({
        kind: this.graphColumnKind(dataSource.driver.normalizeType(column)),
        name: column.propertyName,
        sqlName: this.sql.escapeName(dataSource, column.databaseName),
      });
    }
    return columns;
  }

  /**
   * Resolves filters and sort keys to columns, checking `<` and `>` against
   * column kinds.
   * @throws RenderOptionsError on an unknown column or unfit value.
   */
  resolveGraphView(
    columns: readonly GraphColumn[],
    filters: readonly GraphFilter[],
    sorts: readonly GraphSort[],
  ): GraphView {
    const predicates: GraphPredicate[] = [];
    for (const filter of filters) {
      predicates.push(this.resolvePredicate(columns, filter));
    }
    const orders: GraphOrder[] = [];
    for (const sort of sorts) orders.push(this.resolveOrder(columns, sort));
    return { filters: predicates, sorts: orders };
  }
}
