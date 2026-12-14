import {
  FileImportsWorkspaceGraphModule,
  ModuleGraphModule,
  NestjsModulesWorkspaceGraphModule,
  NestjsProjectModule,
  PythonModule,
  TypescriptModule,
  WorkspaceGraphModule,
} from "@codependix/core";
import { Module } from "@nestjs/common";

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
