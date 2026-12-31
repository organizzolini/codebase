import {
  ConfigurationModule,
  PythonModule,
  TypescriptModule,
} from "@codependix/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ModuleGraphModule } from "../../../module-graph/module-graph.module";
import { NeighborhoodModule } from "../../../neighborhood/neighborhood.module";
import { NestjsProjectModule } from "../../../nestjs-project/nestjs-project.module";

import { MeasurementService } from "./measurement.service";
import { FileImportsWorkspaceGraphModule } from "./modules/file-imports-workspace-graph/file-imports-workspace-graph.module";
import { NestjsModulesWorkspaceGraphModule } from "./modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.module";
import { WorkspaceGraphModule } from "./modules/workspace-graph/workspace-graph.module";

/** The one place a run's graphs are built. */
@Module({
  controllers: [],
  exports: [MeasurementService],
  imports: [
    ConfigurationModule,
    FileImportsWorkspaceGraphModule,
    LoggerModule,
    ModuleGraphModule,
    NeighborhoodModule,
    NestjsModulesWorkspaceGraphModule,
    NestjsProjectModule,
    PythonModule,
    TypescriptModule,
    WorkspaceGraphModule,
  ],
  providers: [MeasurementService],
})
export class MeasurementModule {}
