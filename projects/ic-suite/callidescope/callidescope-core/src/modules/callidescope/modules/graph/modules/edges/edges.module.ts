import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ClassesModule } from "../../../../../classes/classes.module";
import { ProgramModule } from "../../../../../program/program.module";
import { WorkspaceModule } from "../../../../../workspace/workspace.module";

import { EdgesService } from "./edges.service";
import { CallSitesModule } from "./modules/call-sites/call-sites.module";
import { SymbolResolutionModule } from "./modules/symbol-resolution/symbol-resolution.module";

/**
 * Provides call-site discovery and resolution into call-graph edges.
 */
@Module({
  controllers: [],
  exports: [CallSitesModule, EdgesService, SymbolResolutionModule],
  imports: [
    CallSitesModule,
    ClassesModule,
    LoggerModule,
    ProgramModule,
    SymbolResolutionModule,
    WorkspaceModule,
  ],
  providers: [EdgesService],
})
export class EdgesModule {}
