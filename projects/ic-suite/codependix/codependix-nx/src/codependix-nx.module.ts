import { BranchComparisonModule, RunModule } from "@codependix/core";
import { ComparisonReportModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { ComparisonDeliveryModule } from "@codebase/processes";

import { AffectedProjectsModule } from "./modules/affected-projects/affected-projects.module";
import { BatchModule } from "./modules/batch/batch.module";
import { GateModule } from "./modules/gate/gate.module";
import { PluginModule } from "./modules/plugin/plugin.module";

/**
 * Root module of the plugin's application context.
 *
 * Built once per process and cached — the Nx daemon is long-lived, so paying
 * for a NestJS context on every inference or executor invocation would make
 * this plugin the slowest thing in the graph.
 */
@Module({
  controllers: [],
  exports: [
    AffectedProjectsModule,
    BatchModule,
    BranchComparisonModule,
    ComparisonDeliveryModule,
    ComparisonReportModule,
    GateModule,
    PluginModule,
    RunModule,
  ],
  imports: [
    AffectedProjectsModule,
    BatchModule,
    BranchComparisonModule,
    ComparisonDeliveryModule,
    ComparisonReportModule,
    GateModule,
    PluginModule,
    RunModule,
  ],
  providers: [],
})
export class MainModule {}
