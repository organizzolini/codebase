import {
  FileImportsWorkspaceGraphModule,
  ModuleGraphModule,
  NestjsModulesWorkspaceGraphModule,
  NestjsProjectModule,
  PythonModule,
  TypescriptModule,
  WorkspaceGraphModule,
} from "@codependix/core";
import { ConfigurationModule } from "@codependix/input";
import { Module } from "@nestjs/common";

import { DeliveryModule } from "../delivery/delivery.module";

import { WorkspaceGraphsService } from "./workspace-graphs.service";

/** Provides every whole-workspace graph pass: Nx, file-imports, and NestJS modules. */
@Module({
  controllers: [],
  exports: [WorkspaceGraphsService],
  imports: [
    ConfigurationModule,
    DeliveryModule,
    FileImportsWorkspaceGraphModule,
    ModuleGraphModule,
    NestjsModulesWorkspaceGraphModule,
    NestjsProjectModule,
    PythonModule,
    TypescriptModule,
    WorkspaceGraphModule,
  ],
  providers: [WorkspaceGraphsService],
})
export class WorkspaceGraphsModule {}
