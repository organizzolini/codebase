import { BranchComparisonModule } from "@coinagerie/core";
import { ComparisonReportModule } from "@coinagerie/output";
import { Module } from "@nestjs/common";

import { ComparisonDeliveryModule } from "@codebase/processes";

import { CompareTaskService } from "./compare-task.service";
import { AffectedProjectsModule } from "./modules/affected-projects/affected-projects.module";

/** Provides one run of the compare executor. */
@Module({
  controllers: [],
  exports: [CompareTaskService],
  imports: [
    AffectedProjectsModule,
    BranchComparisonModule,
    ComparisonDeliveryModule,
    ComparisonReportModule,
  ],
  providers: [CompareTaskService],
})
export class CompareTaskModule {}
