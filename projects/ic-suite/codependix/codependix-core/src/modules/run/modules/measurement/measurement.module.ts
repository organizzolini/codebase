import { Module } from "@nestjs/common";

import { ModuleGraphModule } from "../../../module-graph/module-graph.module";
import { NeighborhoodModule } from "../../../neighborhood/neighborhood.module";
import { NestjsProjectModule } from "../../../nestjs-project/nestjs-project.module";
import { PythonModule } from "../../../python/python.module";
import { TypescriptModule } from "../../../typescript/typescript.module";

import { MeasurementService } from "./measurement.service";
import { FileImportsWorkspaceGraphModule } from "./modules/file-imports-workspace-graph/file-imports-workspace-graph.module";
import { NestjsModulesWorkspaceGraphModule } from "./modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.module";
import { WorkspaceGraphModule } from "./modules/workspace-graph/workspace-graph.module";

/** The one place a run's graphs are built. */
@Module({
  controllers: [],
  exports: [MeasurementService],
  imports: [
    FileImportsWorkspaceGraphModule,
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
