import { Injectable } from "@nestjs/common";

import { POSTGRES_SKIPPED_TABLES } from "../../../../../postgresql-utilities/postgresql-utilities.constants";

import {
  POSTGRES_NORMALIZATION_RELATIONS_SCHEMA,
  POSTGRES_NORMALIZATION_RELATIONS_SQL,
} from "./postgresql-normalization-catalog.constants";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCatalog,
  PostgresNormalizationSkip,
  PostgresNormalizationTable,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationCatalogOptions } from "./postgresql-normalization-catalog.types";

/**
 * Reads the tables of a database's schemas, and what cannot be tested.
 */
@Injectable()
export class PostgresqlNormalizationCatalogService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Every table of the schemas but TypeORM's own, since links cross tables, and every relation skipped. */
  async read(
    query: PostgresQuery,
    { schemas }: PostgresNormalizationCatalogOptions,
  ): Promise<PostgresNormalizationCatalog> {
    const rows = POSTGRES_NORMALIZATION_RELATIONS_SCHEMA.parse(
      await query(POSTGRES_NORMALIZATION_RELATIONS_SQL, [
        schemas ?? null,
        POSTGRES_SKIPPED_TABLES,
      ]),
    );
    const skipped: PostgresNormalizationSkip[] = [];
    const tables: PostgresNormalizationTable[] = [];

    for (const row of rows) {
      if (row.skip_reason === null) {
        tables.push({
          columns: row.columns,
          estimatedRows: row.estimated_rows,
          foreignKeys: row.foreign_keys,
          name: row.name,
          ...(row.primary_key === null ? {} : { primaryKey: row.primary_key }),
          uniqueKeys: row.unique_keys,
        });
      } else {
        skipped.push({ reason: row.skip_reason, table: row.name });
      }
    }

    return { skipped, tables };
  }
}
