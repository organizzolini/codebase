import { Module } from "@nestjs/common";

import { ScoreWordlikenessModule } from "../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.module";
import { EmbedSensesModule } from "../../../../../embed-senses/embed-senses.module";
import { ModelModule } from "../../../../../model/model.module";
import { BlockMeaningModule } from "../../../block-meaning/block-meaning.module";
import { SimilarSensesModule } from "../../../similar-senses/similar-senses.module";

import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";
import { CompositionStepsModule } from "./modules/composition-steps/composition-steps.module";

/**
 * Registers the composing and screening service over the learned phonotactic
 * model, the similar senses search and the model contract, which embeds descriptions.
 */
@Module({
  controllers: [],
  exports: [ComposeCandidatesFromMatchesService],
  imports: [
    ModelModule,
    ScoreWordlikenessModule,
    SimilarSensesModule,
    CompositionStepsModule,
    EmbedSensesModule,
    BlockMeaningModule,
  ],
  providers: [ComposeCandidatesFromMatchesService],
})
export class ComposeCandidatesFromMatchesModule {}
