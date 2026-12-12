import { Module } from "@nestjs/common";

import { SempientorCoreModule } from "@codebase/sempientor-core";

import { MorphemizeCommand } from "./morphemize.command";

/**
 * Registers the `morphemize` command over the core module, which exports the
 * morphemize service the command calls.
 */
@Module({
  controllers: [],
  exports: [MorphemizeCommand],
  imports: [SempientorCoreModule],
  providers: [MorphemizeCommand],
})
export class MorphemizeModule {}
