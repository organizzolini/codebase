import { Module } from "@nestjs/common";

import { ComparisonReportService } from "./comparison-report.service";
import { ComparisonItemsModule } from "./modules/comparison-items/comparison-items.module";

/**
 * Comparison report module: renders what two refs' call stacks differ in.
 */
@Module({
  controllers: [],
  exports: [ComparisonReportService],
  imports: [ComparisonItemsModule],
  providers: [ComparisonReportService],
})
export class ComparisonReportModule {}
