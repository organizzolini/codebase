import { Module } from "@nestjs/common";

import { StoredTextModule } from "../../../stored-text/stored-text.module";
import { WiktionaryPagesModule } from "../wiktionary-pages/wiktionary-pages.module";

import { WiktionaryCommand } from "./wiktionary.command";

/**
 * Scrapes Latin Wiktionary pages into `wiktionary_pages`.
 */
@Module({
  controllers: [],
  exports: [WiktionaryCommand],
  imports: [StoredTextModule, WiktionaryPagesModule],
  providers: [WiktionaryCommand],
})
export class WiktionaryModule {}
