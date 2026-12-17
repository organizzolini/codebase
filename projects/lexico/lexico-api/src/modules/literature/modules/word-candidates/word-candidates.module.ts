import { Module } from "@nestjs/common";

import {
  Token,
  TypeOrmModule,
  WordForm,
  WordLexeme,
} from "@codebase/lexico-db";

import { WordCandidatesResolver } from "./word-candidates.resolver";
import { WordCandidatesService } from "./word-candidates.service";

/** Provides the readings of a clicked token and the resolver that serves them. */
@Module({
  controllers: [],
  exports: [WordCandidatesService],
  imports: [TypeOrmModule.forFeature([Token, WordForm, WordLexeme])],
  providers: [WordCandidatesResolver, WordCandidatesService],
})
export class WordCandidatesModule {}
