import { Module } from "@nestjs/common";

import { DiscoverAffixesService } from "./discover-affixes.service";

/**
 * Registers the discover affixes service, which reads and writes only the
 * sempientor database, so it imports no other module.
 */
@Module({
  controllers: [],
  exports: [DiscoverAffixesService],
  imports: [],
  providers: [DiscoverAffixesService],
})
export class DiscoverAffixesModule {}
