import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { DictionaryFilterSqlModule } from "../dictionary-filter-sql/dictionary-filter-sql.module";
import { DictionaryRequestsModule } from "../dictionary-requests/dictionary-requests.module";
import { SearchMatchingModule } from "../search/modules/search-matching/search-matching.module";

import { DictionaryLemmasResolver } from "./dictionary-lemmas.resolver";
import { DictionaryLemmasService } from "./dictionary-lemmas.service";
import { DictionaryRankingModule } from "./modules/dictionary-ranking/dictionary-ranking.module";
import { DictionarySelectionModule } from "./modules/dictionary-selection/dictionary-selection.module";

/**
 * Pages the lemmas a dictionary query matches.
 */
@Module({
  controllers: [],
  exports: [DictionaryLemmasService],
  imports: [
    DictionaryFilterSqlModule,
    DictionaryRankingModule,
    DictionaryRequestsModule,
    DictionarySelectionModule,
    SearchMatchingModule,
    TypeOrmModule.forFeature([Lexeme]),
  ],
  providers: [DictionaryLemmasResolver, DictionaryLemmasService],
})
export class DictionaryLemmasModule {}
