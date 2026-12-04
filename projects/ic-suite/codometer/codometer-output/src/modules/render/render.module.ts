import { Module } from "@nestjs/common";

import { RenderFormatService } from "./render-format.service";
import { RenderService } from "./render.service";

/** Renders a codometer change collection as the body of a report. */
@Module({
  controllers: [],
  exports: [RenderFormatService, RenderService],
  imports: [],
  providers: [RenderFormatService, RenderService],
})
export class RenderModule {}
