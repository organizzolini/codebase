import { Module } from "@nestjs/common";

import { ProbeExpressionsService } from "./probe-expressions.service";

/**
 * Probe expressions module: expressions parsed into weighted senses.
 */
@Module({
  controllers: [],
  exports: [ProbeExpressionsService],
  imports: [],
  providers: [ProbeExpressionsService],
})
export class ProbeExpressionsModule {}
