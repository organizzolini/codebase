import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { DictionaryErrorsModule } from "../../../dictionary-requests/modules/dictionary-errors/dictionary-errors.module";
import { MacronsModule } from "../../../macrons/macrons.module";
import { SearchMatchingModule } from "../../../search-matching/search-matching.module";

import { DictionaryTextService } from "./dictionary-text.service";
import { DictionaryTiersModule } from "./modules/dictionary-tiers/dictionary-tiers.module";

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
    DictionaryErrorsModule,
    DictionaryTiersModule,
  ],
  providers: [DictionaryTextService],
})
export class DictionaryTextModule {}
