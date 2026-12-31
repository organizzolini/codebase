import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { QueryErrorsModule } from "../../../../../queries/modules/query-errors/query-errors.module";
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
    QueryErrorsModule,
    DictionaryTiersModule,
  ],
  providers: [DictionaryTextService],
})
export class DictionaryTextModule {}
