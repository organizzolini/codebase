import { Module } from "@nestjs/common";

import { GraphRunsModule } from "@codebase/inference";

import { ModelModule } from "../model/model.module";

import { EmbedSensesService } from "./embed-senses.service";
import { VectorsModule } from "./modules/vectors/vectors.module";

/**
 * Registers the embed senses service over the model contract and the graph
 * runs that checkpoint it. The model binds to OpenRouter and reads its
 * variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [EmbedSensesService],
  imports: [GraphRunsModule, ModelModule, VectorsModule],
  providers: [EmbedSensesService],
})
export class EmbedSensesModule {}
