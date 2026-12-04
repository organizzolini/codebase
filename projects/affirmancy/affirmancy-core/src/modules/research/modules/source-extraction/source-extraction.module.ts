import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SourceExtractionService } from "./source-extraction.service";

/**
 * Owns turning a downloaded page into text, with the Readability
 * implementation the research module injects by class.
 */
@Module({
  controllers: [],
  exports: [SourceExtractionService],
  imports: [LoggerModule],
  providers: [SourceExtractionService],
})
export class SourceExtractionModule {}
