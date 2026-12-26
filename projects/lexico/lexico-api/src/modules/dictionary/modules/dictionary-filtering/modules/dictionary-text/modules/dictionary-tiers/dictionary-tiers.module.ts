import { Module } from "@nestjs/common";

import { DictionaryTiersService } from "./dictionary-tiers.service";

/**
 * Dictionary tiers module: the scored tiers of a text condition.
 */
@Module({
  controllers: [],
  exports: [DictionaryTiersService],
  imports: [],
  providers: [DictionaryTiersService],
})
export class DictionaryTiersModule {}
