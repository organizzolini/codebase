import { Module } from "@nestjs/common";

import { DictionaryTiersService } from "./dictionary-tiers.service";

/**
 * TODO: Document the dictionaryTiers module.
 */
@Module({
  controllers: [],
  exports: [DictionaryTiersService],
  imports: [],
  providers: [DictionaryTiersService],
})
export class DictionaryTiersModule {}
