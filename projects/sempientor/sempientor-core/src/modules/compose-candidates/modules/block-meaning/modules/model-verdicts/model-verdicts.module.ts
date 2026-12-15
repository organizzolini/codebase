import { Module } from "@nestjs/common";

import { ModelVerdictsService } from "./model-verdicts.service";

/**
 * Registers the model verdicts service, which reads and writes only the
 * database and never calls a model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ModelVerdictsService],
  imports: [],
  providers: [ModelVerdictsService],
})
export class ModelVerdictsModule {}
