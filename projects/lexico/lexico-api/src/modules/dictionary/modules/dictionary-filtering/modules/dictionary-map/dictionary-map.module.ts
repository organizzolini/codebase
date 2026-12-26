import { Module } from "@nestjs/common";

import { DictionaryMapService } from "./dictionary-map.service";

/**
 * Maps the dictionary's attributes for the shared query builder.
 */
@Module({
  controllers: [],
  exports: [DictionaryMapService],
  imports: [],
  providers: [DictionaryMapService],
})
export class DictionaryMapModule {}
