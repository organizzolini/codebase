import { BranchComparisonModule } from "@codependix/core";
import { ComparisonReportModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { ComparisonDeliveryModule } from "@codebase/processes";

import { PluginModule } from "../plugin/plugin.module";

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
    PluginModule,
  ],
  providers: [CompareTaskService],
})
export class CompareTaskModule {}
