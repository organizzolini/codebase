import { Module } from "@nestjs/common";

import { PostgresqlNormalizationQueryModule } from "../../../postgresql-normalization-query/postgresql-normalization-query.module";

import { PostgresqlNormalizationMeasureService } from "./postgresql-normalization-measure.service";

/**
 * Provides `PostgresqlNormalizationMeasureService`, which reads what the rows show of dependencies.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationMeasureService],
  imports: [PostgresqlNormalizationQueryModule],
  providers: [PostgresqlNormalizationMeasureService],
})
export class PostgresqlNormalizationMeasureModule {}
