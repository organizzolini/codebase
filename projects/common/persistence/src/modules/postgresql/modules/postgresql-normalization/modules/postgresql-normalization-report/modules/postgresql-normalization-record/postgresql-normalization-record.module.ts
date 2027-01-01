import { Module } from "@nestjs/common";

import { PostgresqlNormalizationReferencesModule } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.module";
import { PostgresqlNormalizationReportModule } from "../../postgresql-normalization-report.module";

import { PostgresqlNormalizationRecordService } from "./postgresql-normalization-record.service";

/**
 * Provides `PostgresqlNormalizationRecordService`, which compares a report with the one recorded.
 */
@Module({
  controllers: [],
  exports: [PostgresqlNormalizationRecordService],
  imports: [
    PostgresqlNormalizationReferencesModule,
    PostgresqlNormalizationReportModule,
  ],
  providers: [PostgresqlNormalizationRecordService],
})
export class PostgresqlNormalizationRecordModule {}
