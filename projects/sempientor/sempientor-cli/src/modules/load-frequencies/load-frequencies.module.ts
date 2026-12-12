import { Module } from "@nestjs/common";

import { SempientorAttestCandidatesModule } from "@codebase/sempientor-core";

import { LoadFrequenciesCommand } from "./load-frequencies.command";

/**
 * Registers the `load-frequencies` command over the attestation service,
 * which reads a local file and calls no model.
 */
@Module({
  controllers: [],
  exports: [LoadFrequenciesCommand],
  imports: [SempientorAttestCandidatesModule],
  providers: [LoadFrequenciesCommand],
})
export class LoadFrequenciesModule {}
