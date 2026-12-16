import { Module } from "@nestjs/common";

import { ProjectReportsService } from "./project-reports.service";

/**
 * Provides the per-project findings a project's own README is written from.
 */
@Module({
  controllers: [],
  exports: [ProjectReportsService],
  imports: [],
  providers: [ProjectReportsService],
})
export class ProjectReportsModule {}
