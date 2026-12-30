import { TracedProjectsModule, WorkspaceModule } from "@callidescope/core";
import { Module } from "@nestjs/common";

import { WorkspaceProjectModule } from "@codebase/processes";

import { InferredProjectsService } from "./inferred-projects.service";

/** Provides the projects this plugin infers targets onto. */
@Module({
  controllers: [],
  exports: [InferredProjectsService],
  imports: [TracedProjectsModule, WorkspaceModule, WorkspaceProjectModule],
  providers: [InferredProjectsService],
})
export class InferredProjectsModule {}
