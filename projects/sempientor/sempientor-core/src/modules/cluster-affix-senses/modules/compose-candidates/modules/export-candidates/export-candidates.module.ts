import { Module } from "@nestjs/common";

import { ExportCandidatesService } from "./export-candidates.service";

/**
 * Registers the export service, which only reads the database and never calls
 * a model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ExportCandidatesService],
  imports: [],
  providers: [ExportCandidatesService],
})
export class ExportCandidatesModule {}
