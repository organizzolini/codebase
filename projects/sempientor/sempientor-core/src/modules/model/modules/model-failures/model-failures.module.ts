import { Module } from "@nestjs/common";

import { ModelFailuresService } from "./model-failures.service";

/**
 * Model failures module: which model errors mean a missing setting.
 */
@Module({
  controllers: [],
  exports: [ModelFailuresService],
  imports: [],
  providers: [ModelFailuresService],
})
export class ModelFailuresModule {}
