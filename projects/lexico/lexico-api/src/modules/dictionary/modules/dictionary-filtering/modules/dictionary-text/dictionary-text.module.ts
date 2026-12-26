import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { MacronsModule } from "../../../macrons/macrons.module";
import { SearchMatchingModule } from "../../../search-matching/search-matching.module";

import { DictionaryTextService } from "./dictionary-text.service";

/**
 * Matches dictionary text in Postgres.
 */
@Module({
  controllers: [],
  exports: [DictionaryTextService],
  imports: [
    MacronsModule,
    SearchMatchingModule,
    TypeOrmModule.forFeature([Lexeme]),
  ],
  providers: [DictionaryTextService],
})
export class DictionaryTextModule {}
