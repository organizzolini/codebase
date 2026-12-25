import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { WiktionaryPage } from "@codebase/lexico-db";

import { WiktionaryPagesService } from "./wiktionary-pages.service";

/**
 * Reads and saves the stored Wiktionary pages.
 */
@Module({
  controllers: [],
  exports: [WiktionaryPagesService],
  imports: [TypeOrmModule.forFeature([WiktionaryPage])],
  providers: [WiktionaryPagesService],
})
export class WiktionaryPagesModule {}
