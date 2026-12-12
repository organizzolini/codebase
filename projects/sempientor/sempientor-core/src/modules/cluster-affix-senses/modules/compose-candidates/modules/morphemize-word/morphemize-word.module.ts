import { Module } from "@nestjs/common";

import { MorphemizeWordService } from "./morphemize-word.service";

/**
 * Registers the morphemize word service, which reads only the database and
 * never the model or the network, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [MorphemizeWordService],
  imports: [],
  providers: [MorphemizeWordService],
})
export class MorphemizeWordModule {}
