import { Module } from "@nestjs/common";

import { ComparisonReportService } from "./comparison-report.service";
import { ComparisonLayoutModule } from "./modules/comparison-layout/comparison-layout.module";
import { CreatedRowsModule } from "./modules/created-rows/created-rows.module";
import { MovedRowsModule } from "./modules/moved-rows/moved-rows.module";

/**
 * Comparison report module: renders what two refs' words differ in.
 */
@Module({
  controllers: [],
  exports: [ComparisonReportService],
  imports: [ComparisonLayoutModule, CreatedRowsModule, MovedRowsModule],
  providers: [ComparisonReportService],
})
export class ComparisonReportModule {}
