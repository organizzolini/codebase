import { Module } from "@nestjs/common";

import { EscapeMarkdownService } from "./escape-markdown.service";

/**
 * Escape Markdown module: text made safe for a Markdown report.
 */
@Module({
  controllers: [],
  exports: [EscapeMarkdownService],
  imports: [],
  providers: [EscapeMarkdownService],
})
export class EscapeMarkdownModule {}
