import { ConfigurationModule } from "@codometer/input";
import { ReportsModule } from "@codometer/output";
import { Module } from "@nestjs/common";

import { MeasureModule } from "../../../measure/measure.module";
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
    MeasureModule,
    ProjectsModule,
    ReportModule,
    ReportsModule,
    SourceScopeModule,
  ],
  providers: [ProjectMetricsService],
})
export class ProjectMetricsModule {}
