import { Module } from "@nestjs/common";

import { FileImportsWorkspaceGraphModule } from "../../../../../file-imports-workspace-graph/file-imports-workspace-graph.module";
import { ModuleGraphModule } from "../../../../../module-graph/module-graph.module";
import { NestjsModulesWorkspaceGraphModule } from "../../../../../nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.module";
import { NestjsProjectModule } from "../../../../../nestjs-project/nestjs-project.module";
import { PythonModule } from "../../../../../python/python.module";
import { TypescriptModule } from "../../../../../typescript/typescript.module";
import { WorkspaceGraphModule } from "../../../../../workspace-graph/workspace-graph.module";

import { PathQueryService } from "./path-query.service";

/** Provides path query and rendering services across graph levels. */
@Module({
  controllers: [],
  exports: [PathQueryService],
  imports: [
    FileImportsWorkspaceGraphModule,
    ModuleGraphModule,
    NestjsModulesWorkspaceGraphModule,
    NestjsProjectModule,
    PythonModule,
    TypescriptModule,
    WorkspaceGraphModule,
  ],
  providers: [PathQueryService],
})
export class PathQueryModule {}
