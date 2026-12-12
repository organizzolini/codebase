import { Module } from "@nestjs/common";

import { ModelModule } from "../../../../../../../model/model.module";
import { SimilarSensesModule } from "../../../../../../../similar-senses/similar-senses.module";
import { ModelVerdictsModule } from "../model-verdicts/model-verdicts.module";

import { BlockMeaningService } from "./block-meaning.service";

/**
 * Registers the block meaning service over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [BlockMeaningService],
  imports: [ModelModule, ModelVerdictsModule, SimilarSensesModule],
  providers: [BlockMeaningService],
})
export class BlockMeaningModule {}
