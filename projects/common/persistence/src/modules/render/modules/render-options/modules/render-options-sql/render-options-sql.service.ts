import { Injectable } from "@nestjs/common";

import type {
  GraphFilterOperator,
  GraphOrder,
  GraphPredicate,
} from "../../render-options.types";
import type { DataSource } from "typeorm";
import type { z } from "zod";

/**
 * Builds the SQL a graph command filters, sorts, and pages rows with, from
 * columns already resolved.
 */
@Injectable()
export class RenderOptionsSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The SQL comparing `column` with `placeholder`, the bound value, under `operator`. */
  private comparisonSql(
    column: string,
    operator: GraphFilterOperator,
    placeholder: string,
  ): string {
    if (operator === "=") return `CAST(${column} AS text) = ${placeholder}`;
    if (operator === "!=") {
      return `CAST(${column} AS text) IS DISTINCT FROM ${placeholder}`;
    }
    if (operator === "~=") return `CAST(${column} AS text) LIKE ${placeholder}`;
    if (operator === "<") return `${column} < ${placeholder}`;
    return `${column} > ${placeholder}`;
  }

  // 🌎 Public Methods

  /** Escapes a name for SQL, the way the connection's driver quotes it. */
  escapeName(dataSource: DataSource, name: string): string {
    return dataSource.driver.escape(name);
  }

  /**
   * The WHERE clause keeping rows every predicate matches, values bound as
   * parameters. A NULL matches only `!=`; `~=` wraps its value in wildcards.
   */
  filterClause(predicates: readonly GraphPredicate[]): {
    readonly parameters: string[];
    readonly sql: string;
  } {
    const parameters: string[] = [];
    const clauses: string[] = [];
    for (const { column, operator, value } of predicates) {
      const bound =
        operator === "~="
          ? `%${value.replaceAll(/[\\%_]/gu, String.raw`\$&`)}%`
          : value;
      parameters.push(bound);
      const placeholder = `$${String(parameters.length)}`;
      clauses.push(
        `(${this.comparisonSql(column.sqlName, operator, placeholder)})`,
      );
    }
    return { parameters, sql: clauses.join(" AND ") };
  }

  /**
   * Reads every row `body` selects, a page of `batchSize` at a time.
   * `body` ends in its ORDER BY.
   */
  async selectPages<Schema extends z.ZodType>(
    dataSource: DataSource,
    {
      batchSize,
      body,
      parameters,
      schema,
    }: {
      readonly batchSize: number;
      readonly body: string;
      readonly parameters: readonly unknown[];
      readonly schema: Schema;
    },
  ): Promise<z.infer<Schema>[]> {
    const limit = parameters.length + 1;
    const rows: z.infer<Schema>[] = [];
    for (let offset = 0; ; offset += batchSize) {
      const page: unknown[] = await dataSource.query(
        `${body} LIMIT $${String(limit)} OFFSET $${String(limit + 1)}`,
        [...parameters, batchSize, offset],
      );
      for (const row of page) rows.push(schema.parse(row));
      if (page.length < batchSize) return rows;
    }
  }

  /**
   * The ORDER BY terms that sort by each key in order, with NULLs last in
   * either direction.
   */
  sortClause(orders: readonly GraphOrder[]): string {
    const terms: string[] = [];
    for (const { column, direction } of orders) {
      const order = direction === "desc" ? "DESC" : "ASC";
      terms.push(`${column.sqlName} ${order} NULLS LAST`);
    }
    return terms.join(", ");
  }
}
