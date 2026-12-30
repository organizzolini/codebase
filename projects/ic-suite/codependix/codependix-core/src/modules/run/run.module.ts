import { ConfigurationModule } from "@codependix/input";
import { CombinedOutputModule, PathReportModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { BoundaryCheckModule } from "./modules/boundaries/modules/boundary-check/boundary-check.module";
import { GraphRunModule } from "./modules/graph-run/graph-run.module";
import { PathQueryModule } from "./modules/path-query/path-query.module";
import { RunContextModule } from "./modules/run-context/run-context.module";
import { RunService } from "./run.service";

/**
 * Provides the whole run behind `codependix measure` and `codependix path`:
 * resolve the configuration, build the graphs, then render and write them
 * through the output layer.
 */
@Module({
  controllers: [],
  exports: [RunService],
  imports: [
    BoundaryCheckModule,
    CombinedOutputModule,
    ConfigurationModule,
    GraphRunModule,
    PathQueryModule,
    PathReportModule,
    RunContextModule,
  ],
  providers: [RunService],
})
export class RunModule {}
