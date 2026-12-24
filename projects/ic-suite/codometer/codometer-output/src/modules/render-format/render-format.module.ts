import { Module } from "@nestjs/common";

import { RenderFormatService } from "./render-format.service";

/**
 * Formats and groups what a codometer report shows, for every module that renders.
 */
@Module({
  controllers: [],
  exports: [RenderFormatService],
  imports: [],
  providers: [RenderFormatService],
})
export class RenderFormatModule {}
