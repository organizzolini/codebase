import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CallablesModule } from "../../../../../callables/callables.module";
import { ProgramModule } from "../../../../../program/program.module";
import { WorkspaceModule } from "../../../../../workspace/workspace.module";

import { PackageExportsService } from "./package-exports.service";

/**
 * Provides the callables each traced package exports.
 */
@Module({
  controllers: [],
  exports: [PackageExportsService],
  imports: [CallablesModule, LoggerModule, ProgramModule, WorkspaceModule],
  providers: [PackageExportsService],
})
export class PackageExportsModule {}
