import { PythonModule, TypescriptModule } from "@codependix/file-imports";
import {
  ModuleGraphModule,
  NestjsProjectModule,
} from "@codependix/nestjs-modules";
import { WorkspaceGraphModule } from "@codependix/nx-projects";
import { Module } from "@nestjs/common";

import { BoundaryCheckService } from "./boundary-check.service";
import { BoundariesModule } from "./modules/boundaries/boundaries.module";
import { BoundaryFailureModule } from "./modules/boundary-failure/boundary-failure.module";
import { BoundaryGraphModule } from "./modules/boundary-graph/boundary-graph.module";
import { BoundaryOutcomeReportModule } from "./modules/boundary-outcome-report/boundary-outcome-report.module";
import { BoundaryReportModule } from "./modules/boundary-report/boundary-report.module";

/** Wires rule evaluation together with the four graph builders it judges. */
@Module({
  controllers: [],
  exports: [
    BoundariesModule,
    BoundaryCheckService,
    BoundaryFailureModule,
    BoundaryGraphModule,
    BoundaryOutcomeReportModule,
    BoundaryReportModule,
  ],
  imports: [
    BoundariesModule,
    BoundaryFailureModule,
    BoundaryGraphModule,
    BoundaryOutcomeReportModule,
    BoundaryReportModule,
    ModuleGraphModule,
    NestjsProjectModule,
    PythonModule,
    TypescriptModule,
    WorkspaceGraphModule,
  ],
  providers: [BoundaryCheckService],
})
export class BoundaryCheckModule {}
