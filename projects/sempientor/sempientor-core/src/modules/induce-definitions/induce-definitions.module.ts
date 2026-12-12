import { Module } from "@nestjs/common";

import { ModelModule } from "../model/model.module";

import { InduceDefinitionsService } from "./induce-definitions.service";

/**
 * Registers the induce definitions service over the model contract, which binds
 * to OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [InduceDefinitionsService],
  imports: [ModelModule],
  providers: [InduceDefinitionsService],
})
export class InduceDefinitionsModule {}
