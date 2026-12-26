import { Module } from "@nestjs/common";

import { EscapeMarkdownModule } from "../../../render-dictionary/modules/escape-markdown/escape-markdown.module";

import { SelectReadingsService } from "./select-readings.service";

/**
 * Registers the reading selection service, which groups dictionary entries,
 * selects morpheme readings, and aligns synthesizer verdicts.
 */
@Module({
  controllers: [],
  exports: [SelectReadingsService],
  imports: [EscapeMarkdownModule],
  providers: [SelectReadingsService],
})
export class SelectReadingsModule {}
