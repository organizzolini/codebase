import { ConfigurationModule } from "@codependix/input";
import { DeliveryModule, MermaidModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { NestjsProjectModule } from "../../../../../nestjs-project/nestjs-project.module";
import { PythonModule } from "../../../../../python/python.module";
import { TypescriptModule } from "../../../../../typescript/typescript.module";
import { WorkspaceGraphModule } from "../../../../../workspace-graph/workspace-graph.module";
import { FileImportsWorkspaceGraphModule } from "../../../file-imports-workspace-graph/file-imports-workspace-graph.module";
import { GraphReaderModule } from "../../../graph-reader/graph-reader.module";
import { NestjsModulesWorkspaceGraphModule } from "../../../nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.module";

import { WorkspaceGraphsService } from "./workspace-graphs.service";

/** Provides every whole-workspace graph pass: Nx, file-imports, and NestJS modules. */
@Module({
  controllers: [],
  exports: [WorkspaceGraphsService],
  imports: [
    GraphReaderModule,
    ConfigurationModule,
    DeliveryModule,
    FileImportsWorkspaceGraphModule,
    MermaidModule,
    NestjsModulesWorkspaceGraphModule,
    NestjsProjectModule,
    PythonModule,
    TypescriptModule,
    WorkspaceGraphModule,
  ],
  providers: [WorkspaceGraphsService],
})
export class WorkspaceGraphsModule {}
