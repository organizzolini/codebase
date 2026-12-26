import { Module } from "@nestjs/common";

import { IngestionRunService } from "./ingestion-run.service";

/**
 * Picks the items an ingestion run reads, and judges and describes its failures.
 */
@Module({
  controllers: [],
  exports: [IngestionRunService],
  imports: [],
  providers: [IngestionRunService],
})
export class IngestionRunModule {}
