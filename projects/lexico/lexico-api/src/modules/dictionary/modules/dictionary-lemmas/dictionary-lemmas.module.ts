import { Module } from "@nestjs/common";

import { QueryPathsModule } from "@codebase/interface";

import { DictionaryTextModule } from "../dictionary-filtering/modules/dictionary-text/dictionary-text.module";
import { DictionaryRequestsModule } from "../dictionary-requests/dictionary-requests.module";
import { SearchMatchingModule } from "../search-matching/search-matching.module";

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
    DictionaryRankingModule,
    DictionaryRequestsModule,
    DictionarySelectionModule,
    DictionaryTextModule,
    QueryPathsModule,
    SearchMatchingModule,
  ],
  providers: [DictionaryLemmasResolver, DictionaryLemmasService],
})
export class DictionaryLemmasModule {}
