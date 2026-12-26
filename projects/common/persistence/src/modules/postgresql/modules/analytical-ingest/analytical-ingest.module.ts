import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { AnalyticalIngestService } from "./analytical-ingest.service";

/** Provides a schema's analytical ingest and the queries on its copies. */
@Module({
  controllers: [],
  exports: [AnalyticalIngestService],
  imports: [LoggerModule],
  providers: [AnalyticalIngestService],
})
export class AnalyticalIngestModule {}
