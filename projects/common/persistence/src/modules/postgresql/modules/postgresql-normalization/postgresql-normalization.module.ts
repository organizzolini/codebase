import { Module } from "@nestjs/common";

import { PostgresqlNormalizationMeasureModule } from "./modules/postgresql-normalization-measure/postgresql-normalization-measure.module";

/**
 * Registers the command that reports how far a database is normalized.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationMeasureModule],
  imports: [PostgresqlNormalizationMeasureModule],
  providers: [],
})
export class PostgresqlNormalizationModule {}
