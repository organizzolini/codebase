import { Module } from "@nestjs/common";

import { PostgresqlNormalizationReferencesModule } from "../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.module";

import { PostgresqlNormalizationFactsModule } from "./modules/postgresql-normalization-facts/postgresql-normalization-facts.module";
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
    PostgresqlNormalizationFactsModule,
    PostgresqlNormalizationFormModule,
    PostgresqlNormalizationReferencesModule,
    PostgresqlNormalizationRenderModule,
  ],
  providers: [PostgresqlNormalizationReportService],
})
export class PostgresqlNormalizationReportModule {}
