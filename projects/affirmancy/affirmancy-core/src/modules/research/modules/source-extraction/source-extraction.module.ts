import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SOURCE_EXTRACTOR } from "./source-extraction.constants";
import { SourceExtractionService } from "./source-extraction.service";

/**
 * Owns turning a downloaded page into text. Provides the Readability
 * implementation, also under `SOURCE_EXTRACTOR`, the token the research module
 * injects so another extractor can take its place.
 */
@Module({
  controllers: [],
  exports: [SOURCE_EXTRACTOR, SourceExtractionService],
  imports: [LoggerModule],
  providers: [
    SourceExtractionService,
    { provide: SOURCE_EXTRACTOR, useExisting: SourceExtractionService },
  ],
})
export class SourceExtractionModule {}
