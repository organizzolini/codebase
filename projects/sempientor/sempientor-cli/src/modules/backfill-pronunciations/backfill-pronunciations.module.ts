import { Module } from "@nestjs/common";

import { SempientorCoreModule } from "@codebase/sempientor-core";

import { BackfillPronunciationsCommand } from "./backfill-pronunciations.command";

/**
 * Registers the `backfill-pronunciations` command over the core module, which
 * exports the backfill service the command calls.
 */
@Module({
  controllers: [],
  exports: [BackfillPronunciationsCommand],
  imports: [SempientorCoreModule],
  providers: [BackfillPronunciationsCommand],
})
export class BackfillPronunciationsModule {}
