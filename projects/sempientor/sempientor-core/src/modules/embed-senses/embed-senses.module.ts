import { Module } from "@nestjs/common";

import { ModelModule } from "../model/model.module";

import { EmbedSensesService } from "./embed-senses.service";

/**
 * Registers the embed senses service over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [EmbedSensesService],
  imports: [ModelModule],
  providers: [EmbedSensesService],
})
export class EmbedSensesModule {}
