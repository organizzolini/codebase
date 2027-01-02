import { Module } from "@nestjs/common";

import { PostgresqlNormalizationRenderModule } from "../postgresql-normalization-report/modules/postgresql-normalization-render/postgresql-normalization-render.module";

import { PostgresqlNormalizationComparisonService } from "./postgresql-normalization-comparison.service";

/**
 * Provides `PostgresqlNormalizationComparisonService`, which tells what differs between two reports.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationComparisonService],
  imports: [PostgresqlNormalizationRenderModule],
  providers: [PostgresqlNormalizationComparisonService],
})
export class PostgresqlNormalizationComparisonModule {}
