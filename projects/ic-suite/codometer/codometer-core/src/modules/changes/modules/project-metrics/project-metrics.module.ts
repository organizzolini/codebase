import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { SourceScopeModule } from "../../../measure/modules/source-scope/source-scope.module";
import { DestinationsModule } from "../../../run/modules/destinations/destinations.module";
import { ReportModule } from "../../../run/modules/report/report.module";
import { ProjectsModule } from "../items/modules/projects/projects.module";

import { ProjectMetricsService } from "./project-metrics.service";

/**
 * NestJS module that measures the projects a branch touched.
 */
@Module({
  controllers: [],
  exports: [ProjectMetricsService],
  imports: [
    ConfigurationModule,
    DestinationsModule,
    ProjectsModule,
    ReportModule,
    SourceScopeModule,
  ],
  providers: [ProjectMetricsService],
})
export class ProjectMetricsModule {}
