import { Module } from "@nestjs/common";

import { EscapeMarkdownModule } from "./modules/escape-markdown/escape-markdown.module";
import { RenderDictionaryService } from "./render-dictionary.service";

/**
 * Registers the dictionary renderer, which only reads the database and never
 * calls a model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [RenderDictionaryService],
  imports: [EscapeMarkdownModule],
  providers: [RenderDictionaryService],
})
export class RenderDictionaryModule {}
