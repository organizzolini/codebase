import { TracedProjectsModule, WorkspaceModule } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { FileChangesModule, NxModule } from "@codebase/processes";

import { AffectedProjectsService } from "./affected-projects.service";

/** Provides the projects a workspace comparison covers. */
@Module({
  controllers: [],
  exports: [AffectedProjectsService],
  imports: [
    ConfigurationModule,
    NxModule,
    FileChangesModule,
    TracedProjectsModule,
    WorkspaceModule,
  ],
  providers: [AffectedProjectsService],
})
export class AffectedProjectsModule {}
