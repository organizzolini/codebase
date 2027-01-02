import { Module } from "@nestjs/common";

import { PostgresqlNormalizationCompareModule } from "./modules/postgresql-normalization-compare/postgresql-normalization-compare.module";
import { PostgresqlNormalizationMeasureModule } from "./modules/postgresql-normalization-measure/postgresql-normalization-measure.module";

/**
 * Registers the commands that report how far a database is normalized, and how a branch changes that.
 */
@Module({
  controllers: [],
  exports: [
    PostgresqlNormalizationCompareModule,
    PostgresqlNormalizationMeasureModule,
  ],
  imports: [
    PostgresqlNormalizationCompareModule,
    PostgresqlNormalizationMeasureModule,
  ],
  providers: [],
})
export class PostgresqlNormalizationModule {}
