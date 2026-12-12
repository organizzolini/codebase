import { Module } from "@nestjs/common";

import { SempientorRenderSummariesModule } from "@codebase/sempientor-core";

import { RenderSummariesCommand } from "./render-summaries.command";

/**
 * Registers the `render-summaries` command over the renderer, which only
 * reads the database and needs no hosted model.
 */
@Module({
  controllers: [],
  exports: [RenderSummariesCommand],
  imports: [SempientorRenderSummariesModule],
  providers: [RenderSummariesCommand],
})
export class RenderSummariesModule {}
