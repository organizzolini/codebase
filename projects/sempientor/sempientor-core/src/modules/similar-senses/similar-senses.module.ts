import { Module } from "@nestjs/common";

import { ModelModule } from "../model/model.module";

import { SimilarSensesService } from "./similar-senses.service";

/**
 * Registers the similar senses service over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [SimilarSensesService],
  imports: [ModelModule],
  providers: [SimilarSensesService],
})
export class SimilarSensesModule {}
