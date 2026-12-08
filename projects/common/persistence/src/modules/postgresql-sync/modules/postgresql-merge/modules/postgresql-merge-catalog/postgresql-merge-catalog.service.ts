import { Injectable } from "@nestjs/common";

import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresMergeError } from "../../postgresql-merge.constants";

import {
  columnMismatchMessage,
  missingMatchKeyMessage,
  nullsDistinctNaturalKeyMessage,
  POSTGRES_MERGE_COLUMNS_SCHEMA,
  POSTGRES_MERGE_COLUMNS_SQL,
  POSTGRES_MERGE_NATURAL_KEY_SCHEMA,
  POSTGRES_MERGE_NATURAL_KEY_SQL,
  unusableNaturalKeyMessage,
} from "./postgresql-merge-catalog.constants";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresMergeColumns,
  PostgresMergeQueries,
  PostgresMergeTable,
} from "../../postgresql-merge.types";
import type { PostgresMergeColumnRow } from "./postgresql-merge-catalog.types";

/**
 * Reads the catalog of both databases: each table's columns and match key, and
 * whether the two sides agree. Each public method calls helpers, and those call none.
 */
@Injectable()
export class PostgresqlMergeCatalogService {
  // 🏗 Dependency Injection

  constructor(private readonly tableNames: PostgresqlTablesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Refuses a `<table>_natural_key` index that cannot match rows.
   * @throws PostgresMergeError for a partial, expression, invalid, non-unique
   * or NULL-distinct natural key over nullable columns.
   */
  private async checkNaturalKey(
    query: PostgresQuery,
    table: string,
    name: string,
  ): Promise<void> {
    const [index] = POSTGRES_MERGE_NATURAL_KEY_SCHEMA.parse(
      await query(POSTGRES_MERGE_NATURAL_KEY_SQL, [name]),
    );
    if (index?.unusable === true) {
      throw new PostgresMergeError(
        unusableNaturalKeyMessage(table, index.index_name),
      );
    }
    if (index?.nulls_distinct === true) {
      throw new PostgresMergeError(
        nullsDistinctNaturalKeyMessage(table, index.index_name),
      );
    }
  }

  /** The names of the columns whose `flag` is set. */
  private columnsWhere(
    columns: readonly PostgresMergeColumnRow[],
    flag: "match_key" | "nullable" | "primary_key",
  ): string[] {
    const names: string[] = [];
    for (const column of columns) {
      if (column[flag]) names.push(column.name);
    }
    return names;
  }

  /** A table's columns as the target has them, and how they differ from the source's, if they do. */
  private async readColumns(
    queries: PostgresMergeQueries,
    table: string,
    name: string,
  ): Promise<{ columns: PostgresMergeColumns; mismatch: string | undefined }> {
    const target = POSTGRES_MERGE_COLUMNS_SCHEMA.parse(
      await queries.target(POSTGRES_MERGE_COLUMNS_SQL, [name]),
    );
    const source = POSTGRES_MERGE_COLUMNS_SCHEMA.parse(
      await queries.source(POSTGRES_MERGE_COLUMNS_SQL, [name]),
    );
    const sourceNames = source.map(({ name: column }) => column);
    const targetNames = target.map(({ name: column }) => column);
    const onlySource = sourceNames.filter(
      (column) => !targetNames.includes(column),
    );
    const onlyTarget = targetNames.filter(
      (column) => !sourceNames.includes(column),
    );

    return {
      columns: {
        all: targetNames,
        matchKey: this.columnsWhere(target, "match_key"),
        nullable: this.columnsWhere(target, "nullable"),
        primary: this.columnsWhere(target, "primary_key"),
      },
      mismatch:
        onlySource.length > 0 || onlyTarget.length > 0
          ? columnMismatchMessage(table, onlySource, onlyTarget)
          : undefined,
    };
  }

  // 🌎 Public Methods

  /**
   * Each table with its fillable columns and match key.
   * @throws PostgresMergeError for columns that differ, or no natural or primary key.
   */
  async tablesOf(
    queries: PostgresMergeQueries,
    names: readonly string[],
  ): Promise<PostgresMergeTable[]> {
    const tables: PostgresMergeTable[] = [];
    const mismatches: string[] = [];
    const withoutKey: string[] = [];

    for (const table of names) {
      const name = this.tableNames.quotePostgresTable(table);
      await this.checkNaturalKey(queries.target, table, name);
      const { columns, mismatch } = await this.readColumns(
        queries,
        table,
        name,
      );
      if (mismatch !== undefined) mismatches.push(mismatch);
      if (columns.matchKey.length === 0) withoutKey.push(table);
      tables.push({ columns, links: [], map: undefined, name, table });
    }

    if (mismatches.length > 0) {
      throw new PostgresMergeError(mismatches.join("\n"));
    }
    if (withoutKey.length > 0) {
      throw new PostgresMergeError(missingMatchKeyMessage(withoutKey));
    }
    return tables;
  }
}
