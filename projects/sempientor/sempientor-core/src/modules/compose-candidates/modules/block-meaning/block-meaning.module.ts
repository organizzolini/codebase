import { Module } from "@nestjs/common";

import { EmbedSensesModule } from "../../../embed-senses/embed-senses.module";
import { ModelModule } from "../../../model/model.module";
import { SimilarSensesModule } from "../similar-senses/similar-senses.module";

import { BlockMeaningService } from "./block-meaning.service";
import { ModelVerdictsModule } from "./modules/model-verdicts/model-verdicts.module";

/**
 * Registers the block meaning service over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [BlockMeaningService],
  imports: [
    ModelModule,
    ModelVerdictsModule,
    SimilarSensesModule,
    EmbedSensesModule,
  ],
  providers: [BlockMeaningService],
})
export class BlockMeaningModule {}
