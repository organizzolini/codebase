import { Module } from "@nestjs/common";

import { FileImportModule } from "../../../file-import/file-import.module";

import { LoadFrequenciesService } from "./load-frequencies.service";

/**
 * Registers the load frequencies service, which loads a frequency corpus
 * file into the database and never reaches the network.
 */
@Module({
  controllers: [],
  exports: [LoadFrequenciesService],
  imports: [FileImportModule],
  providers: [LoadFrequenciesService],
})
export class LoadFrequenciesModule {}
