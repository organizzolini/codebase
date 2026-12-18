import { Module } from "@nestjs/common";

import { ComposeReadingsModule } from "../../../compose-readings/compose-readings.module";

import { MorphemizeWordService } from "./morphemize-word.service";

/**
 * Registers the morphemize word service, which reads only the database and
 * never the model or the network, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [MorphemizeWordService],
  imports: [ComposeReadingsModule],
  providers: [MorphemizeWordService],
})
export class MorphemizeWordModule {}
