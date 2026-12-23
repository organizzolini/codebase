import { Module } from "@nestjs/common";

import { RenderFormatService } from "../../render-format.service";

import { ProjectMetricsService } from "./project-metrics.service";

/**
 * Renders measured metrics as markdown tables.
 */
@Module({
  controllers: [],
  exports: [ProjectMetricsService],
  imports: [],
  providers: [ProjectMetricsService, RenderFormatService],
})
export class ProjectMetricsModule {}
