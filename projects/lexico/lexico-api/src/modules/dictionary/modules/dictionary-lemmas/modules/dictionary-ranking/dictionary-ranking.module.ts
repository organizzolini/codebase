import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { DictionaryRequestsModule } from "../../../dictionary-requests/dictionary-requests.module";

import { DictionaryRankingService } from "./dictionary-ranking.service";

/**
 * Ranks the lemmas a dictionary query matches.
 */
@Module({
  controllers: [],
  exports: [DictionaryRankingService],
  imports: [DictionaryRequestsModule, TypeOrmModule.forFeature([Lexeme])],
  providers: [DictionaryRankingService],
})
export class DictionaryRankingModule {}
