import { Module } from "@nestjs/common";

import { EscapeMarkdownModule } from "../render-dictionary/modules/escape-markdown/escape-markdown.module";

import { RenderSummariesService } from "./render-summaries.service";

/**
 * Registers the survey summary renderer, which only reads the database and
 * never calls a model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [RenderSummariesService],
  imports: [EscapeMarkdownModule],
  providers: [RenderSummariesService],
})
export class RenderSummariesModule {}
