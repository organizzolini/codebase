import { Module } from "@nestjs/common";

import { ComparisonReportService } from "./comparison-report.service";

/**
 * Comparison report module: renders what two refs' dependencies differ in.
 */
@Module({
  controllers: [],
  exports: [ComparisonReportService],
  imports: [],
  providers: [ComparisonReportService],
})
export class ComparisonReportModule {}
