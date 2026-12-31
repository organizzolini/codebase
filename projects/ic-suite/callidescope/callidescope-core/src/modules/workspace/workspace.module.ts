import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ExecutionModule } from "@codebase/processes";

import { FileFilterService } from "./file-filter.service";
import { WorkspaceService } from "./workspace.service";

/**
 * Provides project discovery, module identity, and file exclusion.
 */
@Module({
  controllers: [],
  exports: [FileFilterService, WorkspaceService],
  imports: [ExecutionModule, LoggerModule],
  providers: [FileFilterService, WorkspaceService],
})
export class WorkspaceModule {}
