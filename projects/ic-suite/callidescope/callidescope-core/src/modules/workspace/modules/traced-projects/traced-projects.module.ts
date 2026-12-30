import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { WorkspaceModule } from "../../workspace.module";

import { TracedProjectsService } from "./traced-projects.service";

/** Provides the one answer to which projects a run traces. */
@Module({
  controllers: [],
  exports: [TracedProjectsService],
  imports: [ConfigurationModule, WorkspaceModule],
  providers: [TracedProjectsService],
})
export class TracedProjectsModule {}
