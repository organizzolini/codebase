import { BranchComparisonModule } from "@callidescope/core";
import { ComparisonReportModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { ComparisonDeliveryModule } from "@codebase/processes";

import { OptionsModule } from "../options/options.module";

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
    OptionsModule,
  ],
  providers: [CompareTaskService],
})
export class CompareTaskModule {}
