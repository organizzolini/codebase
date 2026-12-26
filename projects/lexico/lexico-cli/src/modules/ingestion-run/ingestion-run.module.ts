import { Module } from "@nestjs/common";

import { IngestionRunService } from "./ingestion-run.service";

/**
 * Judges what a failure means for an ingestion run.
 */
@Module({
  controllers: [],
  exports: [IngestionRunService],
  imports: [],
  providers: [IngestionRunService],
})
export class IngestionRunModule {}
