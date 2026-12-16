import { Module } from "@nestjs/common";

import { GraphRunsModule } from "../graph-runs/graph-runs.module";
import { ModelModule } from "../model/model.module";

import { EmbedSensesService } from "./embed-senses.service";

/**
 * Registers the embed senses service over the model contract and the graph
 * runs that checkpoint it. The model binds to OpenRouter and reads its
 * variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [EmbedSensesService],
  imports: [GraphRunsModule, ModelModule],
  providers: [EmbedSensesService],
})
export class EmbedSensesModule {}
