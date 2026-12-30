import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import {
  ConfigurationSourcesModule,
  SnapshotsModule,
} from "@codebase/processes";

import { ProjectsModule } from "../../../projects/projects.module";
import { ReportLocationsModule } from "../report-locations/report-locations.module";

import { ProjectReportsService } from "./project-reports.service";

/**
 * NestJS module that finds each project's report on both sides of a branch.
 */
@Module({
  controllers: [],
  exports: [ProjectReportsService],
  imports: [
    ConfigurationModule,
    ConfigurationSourcesModule,
    ProjectsModule,
    ReportLocationsModule,
    SnapshotsModule,
  ],
  providers: [ProjectReportsService],
})
export class ProjectReportsModule {}
