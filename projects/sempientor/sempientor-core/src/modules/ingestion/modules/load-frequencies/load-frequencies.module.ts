import { Module } from "@nestjs/common";

import { GraphRunsModule } from "@codebase/inference";

import { LoadFrequenciesService } from "./load-frequencies.service";

/**
 * Registers the load frequencies service, which loads a frequency corpus
 * file into the database and never reaches the network.
 */
@Module({
  controllers: [],
  exports: [LoadFrequenciesService],
  imports: [GraphRunsModule],
  providers: [LoadFrequenciesService],
})
export class LoadFrequenciesModule {}
