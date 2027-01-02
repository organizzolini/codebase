import { Module } from "@nestjs/common";

import { PostgresqlTablesModule } from "../../../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.module";

import { PostgresqlNormalizationQueryService } from "./postgresql-normalization-query.service";

/**
 * Provides `PostgresqlNormalizationQueryService`, which runs the queries that test candidates.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationQueryService],
  imports: [PostgresqlTablesModule],
  providers: [PostgresqlNormalizationQueryService],
})
export class PostgresqlNormalizationQueryModule {}
