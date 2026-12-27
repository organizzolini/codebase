import { BranchComparisonModule, RunModule } from "@coinagerie/core";
import { ComparisonReportModule } from "@coinagerie/output";
import { Module } from "@nestjs/common";

import { ComparisonDeliveryModule } from "@codebase/processes";

import { AffectedProjectsModule } from "./modules/affected-projects/affected-projects.module";
import { MeasureTaskModule } from "./modules/measure-task/measure-task.module";
import { PluginModule } from "./modules/plugin/plugin.module";

/**
 * Root module of the plugin's application context.
 *
 * Built once per process and cached — the Nx daemon is long-lived, so paying
 * for a NestJS context on every inference would make this plugin the slowest
 * thing in the graph.
 */
@Module({
  controllers: [],
  exports: [
    AffectedProjectsModule,
    BranchComparisonModule,
    ComparisonDeliveryModule,
    ComparisonReportModule,
    MeasureTaskModule,
    PluginModule,
    RunModule,
  ],
  imports: [
    AffectedProjectsModule,
    BranchComparisonModule,
    ComparisonDeliveryModule,
    ComparisonReportModule,
    MeasureTaskModule,
    PluginModule,
    RunModule,
  ],
  providers: [],
})
export class MainModule {}
