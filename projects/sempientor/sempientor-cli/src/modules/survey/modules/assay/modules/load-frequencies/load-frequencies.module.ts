import { Module } from "@nestjs/common";

import { SempientorLoadFrequenciesModule } from "@codebase/sempientor-core";

import { LoadFrequenciesCommand } from "./load-frequencies.command";

/**
 * Registers the `load-frequencies` command over the load frequencies service,
 * which reads a local file and calls no model.
 */
@Module({
  controllers: [],
  exports: [LoadFrequenciesCommand],
  imports: [SempientorLoadFrequenciesModule],
  providers: [LoadFrequenciesCommand],
})
export class LoadFrequenciesModule {}
