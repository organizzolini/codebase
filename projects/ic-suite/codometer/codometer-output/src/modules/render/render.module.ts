import { Module } from "@nestjs/common";

import { ProjectMetricsModule } from "./modules/project-metrics/project-metrics.module";
import { RenderFormatService } from "./render-format.service";
import { RenderService } from "./render.service";

/** Renders a codometer change collection as the body of a report. */
@Module({
  controllers: [],
  exports: [RenderFormatService, RenderService],
  imports: [ProjectMetricsModule],
  providers: [RenderFormatService, RenderService],
})
export class RenderModule {}
