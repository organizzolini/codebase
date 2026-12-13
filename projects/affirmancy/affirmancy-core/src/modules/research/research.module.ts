import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SearxngModule } from "./modules/searxng/searxng.module";
import { SourceDownloadModule } from "./modules/source-download/source-download.module";
import { SourceExtractionModule } from "./modules/source-extraction/source-extraction.module";
import { ResearchService } from "./research.service";

/**
 * Owns the SearxNG research that feeds the reference document: search,
 * download and extract each result, and keep the readable ones. Also holds the
 * environment the research reads.
 */
@Module({
  controllers: [],
  exports: [ResearchService],
  imports: [
    LoggerModule,
    SearxngModule,
    SourceDownloadModule,
    SourceExtractionModule,
  ],
  providers: [ResearchService],
})
export class ResearchModule {}
