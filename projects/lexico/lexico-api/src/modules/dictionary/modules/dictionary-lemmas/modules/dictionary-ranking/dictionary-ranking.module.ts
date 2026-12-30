import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";
import {
  AnalyticalIngestModule,
  QuerySqlPaginationModule,
} from "@codebase/persistence";

import { DictionaryFilteringModule } from "../../../dictionary-filtering/dictionary-filtering.module";

import { DictionaryRankingService } from "./dictionary-ranking.service";

/**
 * Ranks the lemmas a dictionary query matches.
 */
@Module({
  controllers: [],
  exports: [DictionaryRankingService],
  imports: [
    DictionaryFilteringModule,
    TypeOrmModule.forFeature([Lexeme]),
    AnalyticalIngestModule,
    QuerySqlPaginationModule,
  ],
  providers: [DictionaryRankingService],
})
export class DictionaryRankingModule {}
