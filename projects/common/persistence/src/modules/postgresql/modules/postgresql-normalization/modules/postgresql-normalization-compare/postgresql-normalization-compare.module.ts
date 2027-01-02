import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ComparisonDeliveryModule, SnapshotsModule } from "@codebase/processes";

import { PostgresqlNormalizationAnalysisModule } from "../postgresql-normalization-analysis/postgresql-normalization-analysis.module";
import { PostgresqlNormalizationComparisonModule } from "../postgresql-normalization-comparison/postgresql-normalization-comparison.module";
import { PostgresqlNormalizationReportModule } from "../postgresql-normalization-report/postgresql-normalization-report.module";

import { PostgresqlNormalizationCompareCommand } from "./postgresql-normalization-compare.command";
import { PostgresqlNormalizationCompareService } from "./postgresql-normalization-compare.service";

/**
 * Registers the `postgresql-normalization-compare` command, which reports the repeated facts that a branch adds and removes.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationCompareCommand],
  imports: [
    ComparisonDeliveryModule,
    LoggerModule,
    PostgresqlNormalizationAnalysisModule,
    PostgresqlNormalizationComparisonModule,
    PostgresqlNormalizationReportModule,
    SnapshotsModule,
  ],
  providers: [
    PostgresqlNormalizationCompareCommand,
    PostgresqlNormalizationCompareService,
  ],
})
export class PostgresqlNormalizationCompareModule {}
