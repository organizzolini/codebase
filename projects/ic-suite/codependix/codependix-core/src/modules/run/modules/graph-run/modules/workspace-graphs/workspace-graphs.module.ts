import { ConfigurationModule } from "@codependix/input";
import { DeliveryModule, MermaidModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { FileImportsWorkspaceGraphModule } from "../../../../../file-imports-workspace-graph/file-imports-workspace-graph.module";
import { ModuleGraphModule } from "../../../../../module-graph/module-graph.module";
import { NestjsModulesWorkspaceGraphModule } from "../../../../../nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.module";
import { NestjsProjectModule } from "../../../../../nestjs-project/nestjs-project.module";
import { PythonModule } from "../../../../../python/python.module";
import { TypescriptModule } from "../../../../../typescript/typescript.module";
import { WorkspaceGraphModule } from "../../../../../workspace-graph/workspace-graph.module";

import { WorkspaceGraphsService } from "./workspace-graphs.service";

/** Provides every whole-workspace graph pass: Nx, file-imports, and NestJS modules. */
@Module({
  controllers: [],
  exports: [WorkspaceGraphsService],
  imports: [
    ConfigurationModule,
    DeliveryModule,
    FileImportsWorkspaceGraphModule,
    MermaidModule,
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
