import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { SourceScopeModule } from "../../../measure/modules/source-scope/source-scope.module";
import { ProjectsModule } from "../projects/projects.module";

import { ProjectMetricsService } from "./project-metrics.service";

/**
 * NestJS module that says what to measure of a branch.
 */
@Module({
  controllers: [],
  exports: [ProjectMetricsService],
  imports: [ConfigurationModule, ProjectsModule, SourceScopeModule],
  providers: [ProjectMetricsService],
})
export class ProjectMetricsModule {}
