import { Module } from "@nestjs/common";

import { PostgresqlTablesModule } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.module";

import { PostgresqlMergeCatalogService } from "./postgresql-merge-catalog.service";

/**
 * Provides `PostgresqlMergeCatalogService`, which reads the columns and match
 * key of a merge's tables from both databases.
 */
@Module({
  controllers: [],
  exports: [PostgresqlMergeCatalogService],
  imports: [PostgresqlTablesModule],
  providers: [PostgresqlMergeCatalogService],
})
export class PostgresqlMergeCatalogModule {}
