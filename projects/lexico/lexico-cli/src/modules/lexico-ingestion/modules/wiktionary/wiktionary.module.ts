import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { WiktionaryPage } from "@codebase/lexico-db";

import { StoredTextModule } from "../../../stored-text/stored-text.module";

import { WiktionaryCommand } from "./wiktionary.command";

/**
 * Scrapes Latin Wiktionary pages into `wiktionary_pages`.
 */
@Module({
  controllers: [],
  exports: [WiktionaryCommand],
  imports: [TypeOrmModule.forFeature([WiktionaryPage]), StoredTextModule],
  providers: [WiktionaryCommand],
})
export class WiktionaryModule {}
