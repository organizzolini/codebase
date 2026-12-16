import { Module } from "@nestjs/common";

import { GraphRunsModule } from "../../../../../../../graph-runs/graph-runs.module";
import { MatchMorphemesModule } from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.module";
import { ComposeCandidatesFromMatchesModule } from "../../../compose-candidates-from-matches/compose-candidates-from-matches.module";
import { RankCandidatesModule } from "../../rank-candidates.module";

import { SyntaxService } from "./syntax.service";

/**
 * Registers the syntax service over the morpheme matcher, the composer, the
 * ranker and the graph runs that save each query's thread. Their models bind to OpenRouter on first use, so importing it never
 * fails at boot.
 */
@Module({
  controllers: [],
  exports: [SyntaxService],
  imports: [
    ComposeCandidatesFromMatchesModule,
    GraphRunsModule,
    MatchMorphemesModule,
    RankCandidatesModule,
  ],
  providers: [SyntaxService],
})
export class SyntaxModule {}
