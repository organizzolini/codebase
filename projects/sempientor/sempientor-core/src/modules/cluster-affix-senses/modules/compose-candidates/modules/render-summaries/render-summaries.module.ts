import { Module } from "@nestjs/common";

import { RenderSummariesService } from "./render-summaries.service";

/**
 * Registers the survey summary renderer, which only reads the database and
 * never calls a model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [RenderSummariesService],
  imports: [],
  providers: [RenderSummariesService],
})
export class RenderSummariesModule {}
