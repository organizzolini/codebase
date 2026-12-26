import { BranchComparisonModule } from "@callidescope/core";
import { ComparisonReportModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ComparisonDeliveryModule } from "@codebase/processes";

import { AddressModule } from "./modules/address/address.module";
import { AffectedProjectsModule } from "./modules/affected-projects/affected-projects.module";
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
    AddressModule,
    AffectedProjectsModule,
    BranchComparisonModule,
    ComparisonDeliveryModule,
    ComparisonReportModule,
    PluginModule,
  ],
  imports: [
    AddressModule,
    AffectedProjectsModule,
    BranchComparisonModule,
    ComparisonDeliveryModule,
    ComparisonReportModule,
    LoggerModule,
    PluginModule,
  ],
  providers: [],
})
export class MainModule {}
