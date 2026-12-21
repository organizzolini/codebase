import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { NumbersIngestService } from "./numbers-ingest.service";

/** Owns the numbers step: writes every number and its edges. */
@Module({
  controllers: [],
  exports: [NumbersIngestService],
  imports: [LoggerModule],
  providers: [NumbersIngestService],
})
export class NumbersIngestModule {}
