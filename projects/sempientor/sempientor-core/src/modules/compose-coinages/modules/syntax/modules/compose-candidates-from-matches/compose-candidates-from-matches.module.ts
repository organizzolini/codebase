import { Module } from "@nestjs/common";

import { VectorsModule } from "../../../../../embed-senses/modules/vectors/vectors.module";
import { ModelModule } from "../../../../../model/model.module";
import { SimilarSensesModule } from "../../../../../similar-senses/similar-senses.module";
import { ScoreWordlikenessModule } from "../../../../../survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.module";
import { ComposeReadingsModule } from "../../../compose-readings/compose-readings.module";
import { DescribePartsModule } from "../../../define-coinages/modules/describe-parts/describe-parts.module";

import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";
import { ScreenCandidatesModule } from "./modules/screen-candidates/screen-candidates.module";

/**
 * Registers the composing and screening service over the learned phonotactic
 * model, the similar senses search and the model contract, which embeds descriptions.
 */
@Module({
  controllers: [],
  exports: [ComposeCandidatesFromMatchesService],
  imports: [
    ComposeReadingsModule,
    ModelModule,
    ScoreWordlikenessModule,
    SimilarSensesModule,
    DescribePartsModule,
    ScreenCandidatesModule,
    VectorsModule,
  ],
  providers: [ComposeCandidatesFromMatchesService],
})
export class ComposeCandidatesFromMatchesModule {}
