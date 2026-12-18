import { Module } from "@nestjs/common";

import { TokenQueriesModule } from "./modules/token-queries/token-queries.module";
import { WordCandidatesModule } from "./modules/word-candidates/word-candidates.module";
import { TokensService } from "./tokens.service";

/** Provides the TokensService, which looks up, lists, and searches tokens. */
@Module({
  controllers: [],
  exports: [TokenQueriesModule, TokensService, WordCandidatesModule],
  imports: [TokenQueriesModule, WordCandidatesModule],
  providers: [TokensService],
})
export class TokensModule {}
