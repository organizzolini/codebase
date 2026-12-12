import { Module } from "@nestjs/common";

import { SempientorDiscoverAffixesModule } from "@codebase/sempientor-core";

import { DiscoverAffixesCommand } from "./discover-affixes.command";

/**
 * Registers the `discover-affixes` command over the discover affixes service,
 * which needs only the database.
 */
@Module({
  controllers: [],
  exports: [DiscoverAffixesCommand],
  imports: [SempientorDiscoverAffixesModule],
  providers: [DiscoverAffixesCommand],
})
export class DiscoverAffixesModule {}
