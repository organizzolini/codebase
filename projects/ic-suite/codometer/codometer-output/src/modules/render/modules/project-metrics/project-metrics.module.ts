import { Module } from "@nestjs/common";

import { ComparisonModule } from "../../../comparison/comparison.module";
import { RenderFormatService } from "../../render-format.service";

import { ProjectMetricsService } from "./project-metrics.service";

/**
 * Renders measured metrics as markdown tables.
 */
@Module({
  controllers: [],
  exports: [ProjectMetricsService],
  imports: [ComparisonModule],
  providers: [ProjectMetricsService, RenderFormatService],
})
export class ProjectMetricsModule {}
