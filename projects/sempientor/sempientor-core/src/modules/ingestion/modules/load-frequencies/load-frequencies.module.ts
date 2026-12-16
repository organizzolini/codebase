import { Module } from "@nestjs/common";

import { GraphRunsModule } from "../../../graph-runs/graph-runs.module";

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
