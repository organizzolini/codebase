import { Module } from "@nestjs/common";

import { EscapeMarkdownModule } from "../../../../../render-dictionary/modules/escape-markdown/escape-markdown.module";

import { RenderSyntaxService } from "./render-syntax.service";

/**
 * Render syntax module: a syntax result as JSON or Markdown.
 */
@Module({
  controllers: [],
  exports: [RenderSyntaxService],
  imports: [EscapeMarkdownModule],
  providers: [RenderSyntaxService],
})
export class RenderSyntaxModule {}
