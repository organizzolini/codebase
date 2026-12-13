import { Module } from "@nestjs/common";

import { GraphRunsModule } from "../../../../../../../graph-runs/graph-runs.module";

import { AttestCandidatesService } from "./attest-candidates.service";

/**
 * Registers the attest candidates service, which loads a frequency corpus
 * file into the database and never reaches the network.
 */
@Module({
  controllers: [],
  exports: [AttestCandidatesService],
  imports: [GraphRunsModule],
  providers: [AttestCandidatesService],
})
export class AttestCandidatesModule {}
