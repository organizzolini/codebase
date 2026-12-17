import { Module } from "@nestjs/common";

import { WorkspaceReportService } from "./workspace-report.service";

/**
 * Provides the per-project index and scoreboard of a whole run.
 */
@Module({
  controllers: [],
  exports: [WorkspaceReportService],
  imports: [],
  providers: [WorkspaceReportService],
})
export class WorkspaceReportModule {}
