import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { AnalyticalIngestModule } from "../../analytical-ingest.module";

import { AnalyticalAnswersService } from "./analytical-answers.service";

/** Provides the keeping of answers read from the analytical copies. */
@Module({
  controllers: [],
  exports: [AnalyticalAnswersService],
  imports: [AnalyticalIngestModule, LoggerModule],
  providers: [AnalyticalAnswersService],
})
export class AnalyticalAnswersModule {}
