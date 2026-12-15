import { Module } from "@nestjs/common";

import { MorphemizeEntriesService } from "./morphemize-entries.service";

/**
 * Registers the morphemization line reader, which only parses text, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [MorphemizeEntriesService],
  imports: [],
  providers: [MorphemizeEntriesService],
})
export class MorphemizeEntriesModule {}
