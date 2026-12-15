import { Module } from "@nestjs/common";

import { ScoreCoinagesService } from "./score-coinages.service";

/**
 * Registers the score coinages service, which reads and writes only the
 * database and never calls a model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ScoreCoinagesService],
  imports: [],
  providers: [ScoreCoinagesService],
})
export class ScoreCoinagesModule {}
