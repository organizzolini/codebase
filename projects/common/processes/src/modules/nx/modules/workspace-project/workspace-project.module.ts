import { Module } from "@nestjs/common";

import { WorkspaceProjectService } from "./workspace-project.service";

/** Provides the service that finds the project standing for the workspace. */
@Module({
  controllers: [],
  exports: [WorkspaceProjectService],
  imports: [],
  providers: [WorkspaceProjectService],
})
export class WorkspaceProjectModule {}
