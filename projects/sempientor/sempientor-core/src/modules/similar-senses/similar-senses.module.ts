import { Module } from "@nestjs/common";

import { VectorsModule } from "../embed-senses/modules/vectors/vectors.module";
import { ModelModule } from "../model/model.module";

import { SimilarSensesService } from "./similar-senses.service";

/**
 * Registers the similar senses service over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [SimilarSensesService],
  imports: [ModelModule, VectorsModule],
  providers: [SimilarSensesService],
})
export class SimilarSensesModule {}
