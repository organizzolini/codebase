import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { GraphRunService } from "./graph-run.service";
import { ProjectGraphsModule } from "./modules/project-graphs/project-graphs.module";
import { WorkspaceGraphsModule } from "./modules/workspace-graphs/workspace-graphs.module";

/** Wires every graph-type export pass together behind one orchestrator. */
@Module({
  controllers: [],
  exports: [GraphRunService],
  imports: [LoggerModule, ProjectGraphsModule, WorkspaceGraphsModule],
  providers: [GraphRunService],
})
export class GraphRunModule {}
