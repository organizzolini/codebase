import { Injectable } from "@nestjs/common";

import { PostgresTableNameError } from "../../postgresql-utilities.constants";

/**
 * Qualifies and quotes the table names a dump, restore, or truncate names.
 */
@Injectable()
export class PostgresqlTablesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Schema-qualifies `tables`, resolving unqualified names in `schema`.
   * @throws PostgresTableNameError naming every unqualified table when `schema` is empty.
   */
  qualifyTableNames(
    tables: readonly string[],
    schema: string | undefined,
  ): string[] {
    const unqualified = tables.filter((table) => !table.includes("."));
    if (unqualified.length > 0 && (schema ?? "") === "") {
      throw new PostgresTableNameError(unqualified);
    }
    return tables.map((table) =>
      table.includes(".") ? table : `${schema ?? ""}.${table}`,
    );
  }

  /**
   * Quotes a schema-qualified `table` as `"schema"."table"`, doubling any
   * quote inside either part. The first dot separates the two.
   */
  quotePostgresTable(table: string): string {
    const dot = table.indexOf(".");
    return [table.slice(0, dot), table.slice(dot + 1)]
      .map((part) => `"${part.replaceAll('"', '""')}"`)
      .join(".");
  }
}
