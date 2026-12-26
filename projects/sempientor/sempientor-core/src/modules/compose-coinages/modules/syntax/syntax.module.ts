import { Module } from "@nestjs/common";

import { GraphRunsModule } from "@codebase/inference";

import { ModelFailuresModule } from "../../../model/modules/model-failures/model-failures.module";
import { MatchMorphemesModule } from "../../../similar-senses/modules/match-morphemes/match-morphemes.module";

import { ComposeCandidatesFromMatchesModule } from "./modules/compose-candidates-from-matches/compose-candidates-from-matches.module";
import { RankCandidatesModule } from "./modules/rank-candidates/rank-candidates.module";
import { SelectShownModule } from "./modules/select-shown/select-shown.module";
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
    SelectShownModule,
    ModelFailuresModule,
  ],
  providers: [SyntaxService],
})
export class SyntaxModule {}
