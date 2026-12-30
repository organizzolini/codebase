import { Module } from "@nestjs/common";

import { ComparisonReportService } from "./comparison-report.service";
import { ComparisonLayoutModule } from "./modules/comparison-layout/comparison-layout.module";

/**
 * Comparison report module: renders what two refs' dependencies differ in.
 */
@Module({
  controllers: [],
  exports: [ComparisonReportService],
  imports: [ComparisonLayoutModule],
  providers: [ComparisonReportService],
})
export class ComparisonReportModule {}
