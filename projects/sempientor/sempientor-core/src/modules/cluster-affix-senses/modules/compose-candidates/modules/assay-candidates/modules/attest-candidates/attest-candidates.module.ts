import { Module } from "@nestjs/common";

import { GraphRunsModule } from "../../../../../../../graph-runs/graph-runs.module";
import { AssayCandidatesModule } from "../../assay-candidates.module";

import { AttestCandidatesService } from "./attest-candidates.service";

/**
 * Registers the attest candidates service, which reads the lexicon and a
 * frequency corpus file, never the network, and writes verdicts through the
 * assay candidates module.
 */
@Module({
  controllers: [],
  exports: [AttestCandidatesService],
  imports: [AssayCandidatesModule, GraphRunsModule],
  providers: [AttestCandidatesService],
})
export class AttestCandidatesModule {}
