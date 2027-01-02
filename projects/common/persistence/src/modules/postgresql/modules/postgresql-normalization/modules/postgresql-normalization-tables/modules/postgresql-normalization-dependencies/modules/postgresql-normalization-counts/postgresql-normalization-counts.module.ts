import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../../../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationCountsService } from "./postgresql-normalization-counts.service";

/**
 * Provides `PostgresqlNormalizationCountsService`, which reads what the rows show of dependencies.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationCountsService],
  imports: [PostgresqlNormalizationQueryModule],
  providers: [PostgresqlNormalizationCountsService],
})
export class PostgresqlNormalizationCountsModule {}
