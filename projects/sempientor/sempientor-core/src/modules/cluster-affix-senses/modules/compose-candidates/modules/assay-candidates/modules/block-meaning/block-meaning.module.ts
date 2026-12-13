import { Module } from "@nestjs/common";

import { ModelModule } from "../../../../../../../model/model.module";
import { SimilarSensesModule } from "../../../../../../../similar-senses/similar-senses.module";
import { ScoreCoinagesModule } from "../../../score-coinages/score-coinages.module";

import { BlockMeaningService } from "./block-meaning.service";

/**
 * Registers the meaning service over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [BlockMeaningService],
  imports: [ModelModule, ScoreCoinagesModule, SimilarSensesModule],
  providers: [BlockMeaningService],
})
export class BlockMeaningModule {}
