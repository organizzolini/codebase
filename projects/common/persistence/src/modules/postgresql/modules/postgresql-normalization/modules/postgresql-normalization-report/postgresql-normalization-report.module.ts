import { Module } from "@nestjs/common";

import { PostgresqlNormalizationFormModule } from "./modules/postgresql-normalization-form/postgresql-normalization-form.module";
import { PostgresqlNormalizationRenderModule } from "./modules/postgresql-normalization-render/postgresql-normalization-render.module";
import { PostgresqlNormalizationReportService } from "./postgresql-normalization-report.service";

/**
 * Provides `PostgresqlNormalizationReportService`, which turns findings into one report.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationReportService],
  imports: [
    PostgresqlNormalizationFormModule,
    PostgresqlNormalizationRenderModule,
  ],
  providers: [PostgresqlNormalizationReportService],
})
export class PostgresqlNormalizationReportModule {}
