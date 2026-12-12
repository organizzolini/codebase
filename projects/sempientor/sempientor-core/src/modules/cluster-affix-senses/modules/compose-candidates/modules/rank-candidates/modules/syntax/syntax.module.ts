import { Module } from "@nestjs/common";

import { MatchMorphemesModule } from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.module";
import { ComposeCandidatesFromMatchesModule } from "../../../compose-candidates-from-matches/compose-candidates-from-matches.module";
import { RankCandidatesModule } from "../../rank-candidates.module";

import { SyntaxService } from "./syntax.service";

/**
 * Registers the syntax service over the morpheme matcher, the composer and the
 * ranker. Their models bind to OpenRouter on first use, so importing it never
 * fails at boot.
 */
@Module({
  controllers: [],
  exports: [SyntaxService],
  imports: [
    ComposeCandidatesFromMatchesModule,
    MatchMorphemesModule,
    RankCandidatesModule,
  ],
  providers: [SyntaxService],
})
export class SyntaxModule {}
