import { Module } from "@nestjs/common";

import { AnalyticalIngestService } from "./analytical-ingest.service";

/** Provides the install and uninstall of a schema's analytical ingest. */
@Module({
  controllers: [],
  exports: [AnalyticalIngestService],
  imports: [],
  providers: [AnalyticalIngestService],
})
export class AnalyticalIngestModule {}
