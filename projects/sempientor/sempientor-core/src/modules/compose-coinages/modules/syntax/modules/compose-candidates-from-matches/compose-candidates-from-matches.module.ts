import { Module } from "@nestjs/common";

import { ModelModule } from "../../../../../model/model.module";
import { SimilarSensesModule } from "../../../../../similar-senses/similar-senses.module";
import { ScoreWordlikenessModule } from "../../../../../survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.module";
import { ComposeReadingsModule } from "../../../compose-readings/compose-readings.module";

import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";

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
  ],
  providers: [ComposeCandidatesFromMatchesService],
})
export class ComposeCandidatesFromMatchesModule {}
