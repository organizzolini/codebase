import { Module } from "@nestjs/common";

import { AssayCandidatesService } from "./assay-candidates.service";

/**
 * Registers the assay candidates service, which reads and writes only the
 * database and never the model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [AssayCandidatesService],
  imports: [],
  providers: [AssayCandidatesService],
})
export class AssayCandidatesModule {}
