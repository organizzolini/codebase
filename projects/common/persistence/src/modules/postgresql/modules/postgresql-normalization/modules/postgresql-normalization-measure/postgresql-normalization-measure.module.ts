import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { PostgresqlNormalizationAnalysisModule } from "../postgresql-normalization-analysis/postgresql-normalization-analysis.module";
import { PostgresqlNormalizationReportModule } from "../postgresql-normalization-report/postgresql-normalization-report.module";

import { PostgresqlNormalizationMeasureCommand } from "./postgresql-normalization-measure.command";

/**
 * Registers the `postgresql-normalization-measure` command, which reports how far a database is normalized.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationMeasureCommand],
  imports: [
    LoggerModule,
    PostgresqlNormalizationAnalysisModule,
    PostgresqlNormalizationReportModule,
  ],
  providers: [PostgresqlNormalizationMeasureCommand],
})
export class PostgresqlNormalizationMeasureModule {}
